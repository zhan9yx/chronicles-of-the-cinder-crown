/**
 * @file src/content/packs/wardrobe/wave10c_v2/c4_as_garment_pleated_midnight_tabard_skirt.js
 * Wave-27B Hero Wearable v3: Pleated Midnight Tabard Skirt.
 * High-waisted Astral Order pleated tabard skirt with open side slits, split L/R leg panels,
 * silver filigree border, and glowing cyan star-rune hem glyphs.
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

const PMT_ID = 'c4_as_garment_pleated_midnight_tabard_skirt';
const PMT_NAME = 'Pleated Midnight Tabard Skirt';
const U = 0.01;
const GAP = 0.025;
const MATS = Object.freeze(['silk', 'forged_metal', 'emissive_rune']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: PMT_ID,
  entryId: PMT_ID,
  label: PMT_NAME,
  labelZh: '午夜星纹百褶开衩裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'outer_bottom',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R', 'CALF_L', 'CALF_R']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['waist_open', 'hem_open', 'side_slit_L', 'side_slit_R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/astral_order_scriptorium_sanctuary/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function midnightPalette(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const night = normalizeHexNumber(s.primary, 0x1a1e3c);
  const silver = normalizeHexNumber(s.metal, 0xcad4e8);
  const rune = normalizeHexNumber(s.accent, 0x6fd8ff);
  return {
    primary: hexNumberToString(night),
    secondary: hexNumberToString(scaleLinearHex(night, 1.42)),
    accent: hexNumberToString(rune),
    metal: hexNumberToString(silver),
    m: {
      night,
      cobalt: scaleLinearHex(night, 1.42),
      indigoHi: scaleLinearHex(night, 1.72),
      abyss: scaleLinearHex(night, 0.65),
      silver,
      silverLo: scaleLinearHex(silver, 0.78),
      rune,
      runeHi: scaleLinearHex(rune, 1.18),
    },
  };
}

function quantTone(hex, x, y, z) {
  const m = (((x >> 1) * 5) ^ ((y >> 1) * 11) ^ ((z >> 1) * 7)) & 3;
  if (m === 1) return scaleLinearHex(hex, 1.10);
  if (m === 2) return scaleLinearHex(hex, 0.88);
  return hex;
}

function craftTabardWearable(opts = {}) {
  const pal = midnightPalette(opts);
  const m = pal.m;
  const groups = {
    pelvis: [],
    'thigh.L': [],
    'thigh.R': [],
    'shin.L': [],
    'shin.R': [],
  };
  const occ = new Set();

  const record = (x, y, z, col, mat, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    const k = `${ix}:${iy}:${iz}`;
    if (occ.has(k)) return;
    occ.add(k);
    groups[bone].push({ x: ix, y: iy, z: iz, color: col >>> 0, material: mat, bone, region });
  };

  // Fitted silver-trimmed waist girdle on pelvis (y = 89..99)
  for (let y = 89; y <= 99; y += 1) {
    const f = (y - 89) / 10;
    const stepFlare = y <= 92 ? (92 - y) * 0.55 : 0;
    const rxIn = 18.6 - f * 0.6 + stepFlare * 0.5;
    const rzIn = 11.9 - f * 0.4 + stepFlare;
    const rx = rxIn + 1.8;
    const rz = rzIn + 1.8;
    const cx = -0.5;
    const cz = -1.0;

    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const oDist = Math.abs(dx / rx) ** 4 + Math.abs(dz / rz) ** 4;
        if (oDist > 1.0) continue;
        const iDist = Math.abs(dx / rxIn) ** 4 + Math.abs(dz / rzIn) ** 4;
        if (iDist < 1.0) continue;

        const isTrim = y === 89 || y === 98 || y === 99;
        const isStarClasp = dz > 6 && Math.abs(dx) <= 2.2 && y >= 92 && y <= 96;
        let col = quantTone(m.night, x, y, z);
        let mat = 'silk';
        if (isStarClasp) {
          col = (Math.abs(dx) <= 0.8 && y === 94) ? m.runeHi : m.silver;
          mat = (Math.abs(dx) <= 0.8 && y === 94) ? 'emissive_rune' : 'forged_metal';
        } else if (isTrim) {
          col = quantTone(m.silver, x, y, z);
          mat = 'forged_metal';
        } else if (Math.abs(Math.round(dx)) % 4 === 0) {
          col = quantTone(m.cobalt, x, y, z);
        }
        record(x, y, z, col, mat, 'pelvis', 'waist_girdle');
      }
    }
  }

  // Pleated flared skirt split cleanly into L/R thigh panels (y = 45..88) and shin lower aprons (y = 32..44)
  // Joined smoothly along pelvis at y=88..89 with wide open lateral riding slits below y=78
  for (let y = 32; y <= 88; y += 1) {
    const drop = (88 - y) / 56; // 0 = hip, 1 = lower hem
    const isShinBand = y <= 44;
    const baseRx = 20.1 + drop * 4.2;
    const baseRz = 13.0 + drop * 3.6;
    const cx = -0.5;
    const cz = -1.0;

    for (let angDeg = 0; angDeg < 360; angDeg += 2.0) {
      const theta = (angDeg * Math.PI) / 180;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      // Tall open lateral riding slits along +/- X sides below y=80
      if (y <= 80 && Math.abs(sinT) < 0.36) continue;

      const pleatWave = Math.sin(theta * 14) * (0.45 + drop * 0.65);
      const rX = baseRx + pleatWave;
      const rZ = baseRz + pleatWave * 0.7;

      for (const wallStep of [0, 1]) {
        const scX = Math.sign(cosT) * Math.pow(Math.abs(cosT), 0.72);
        const scZ = Math.sign(sinT) * Math.pow(Math.abs(sinT), 0.72);
        const px = cx + scX * (rX - wallStep * 1.1);
        const pz = cz + scZ * (rZ - wallStep * 1.1);
        const ix = Math.round(px);
        const iz = Math.round(pz);

        // Clean L/R leg bone split at X=0; avoid touching inner thigh core at y<72
        const side = ix < 0 ? -1 : 1;
        const bone = isShinBand ? (side < 0 ? 'shin.L' : 'shin.R') : (side < 0 ? 'thigh.L' : 'thigh.R');
        const region = isShinBand ? (side < 0 ? 'skirt_hem_left' : 'skirt_hem_right') : (side < 0 ? 'skirt_left' : 'skirt_right');

        const isHemTrim = y <= 34;
        const isSlitEdge = y <= 80 && Math.abs(sinT) >= 0.36 && Math.abs(sinT) < 0.44;
        const isCenterTabardTrim = Math.abs(cosT) < 0.14;
        const isRuneGlyph = y === 38 && (Math.abs(ix) % 5 === 0) && Math.abs(sinT) > 0.55;
        const isRuneStar = y === 39 && (Math.abs(ix) % 10 === 0) && Math.abs(sinT) > 0.65;

        let col;
        let mat = 'silk';
        if (isRuneGlyph || isRuneStar) {
          col = isRuneStar ? m.runeHi : m.rune;
          mat = 'emissive_rune';
        } else if (isHemTrim || isSlitEdge || isCenterTabardTrim) {
          col = quantTone(isSlitEdge ? m.silverLo : m.silver, ix, y, iz);
          mat = 'forged_metal';
        } else if (pleatWave > 0.25) {
          col = quantTone(Math.abs(cosT) < 0.35 ? m.indigoHi : m.cobalt, ix, y, iz);
        } else if (pleatWave < -0.25) {
          col = quantTone(m.abyss, ix, y, iz);
        } else {
          col = quantTone(m.night, ix, y, iz);
        }

        record(ix, y, iz, col, mat, bone, region);
      }
    }
  }

  return {
    wearable: {
      id: PMT_ID,
      name: PMT_NAME,
      voxelSizeMeters: U,
      hostSlot: 'lower_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_bottom',
      layer: 2,
      occludesBodyRegions: [],
      wearableParts: Object.entries(groups)
        .filter(([, voxels]) => voxels.length > 0)
        .map(([bone, voxels]) => ({ bone, voxels })),
    },
    pal,
  };
}

function rasterizeGrid(wearable, lod) {
  const pts = wearable.wearableParts.flatMap((p) => p.voxels);
  const bounds = { minX: 1e9, maxX: -1e9, minY: 1e9, maxY: -1e9, minZ: 1e9, maxZ: -1e9 };
  for (const p of pts) {
    if (p.x < bounds.minX) bounds.minX = p.x;
    if (p.x > bounds.maxX) bounds.maxX = p.x;
    if (p.y < bounds.minY) bounds.minY = p.y;
    if (p.y > bounds.maxY) bounds.maxY = p.y;
    if (p.z < bounds.minZ) bounds.minZ = p.z;
    if (p.z > bounds.maxZ) bounds.maxZ = p.z;
  }
  const g = new VoxelCraftGrid(
    bounds.maxX - bounds.minX + 5,
    bounds.maxY - bounds.minY + 5,
    bounds.maxZ - bounds.minZ + 5,
    { voxelSizeMeters: U, materialKeys: MATS },
  );
  const ids = { silk: 1, forged_metal: 2, emissive_rune: 3 };
  for (const p of pts) {
    if (lod >= 1 && (p.y & 1)) continue;
    g.set(p.x - bounds.minX + 2, p.y - bounds.minY + 2, p.z - bounds.minZ + 2, p.color >>> 0, ids[p.material] || 1);
  }
  return g;
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, pal } = craftTabardWearable(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = (o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const g = rasterizeGrid(wearable, lodLevel);
  const handle = buildCraftAssetHandle(PMT_ID, g, {
    lodLevel,
    id: PMT_ID,
    entryId: PMT_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R'],
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return {
    ...handle,
    wearable,
    grid: g,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
