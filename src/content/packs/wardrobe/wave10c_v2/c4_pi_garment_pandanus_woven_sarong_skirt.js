/**
 * @file src/content/packs/wardrobe/wave10c_v2/c4_pi_garment_pandanus_woven_sarong_skirt.js
 * Wave-27B Hero Wearable v3: Pandanus Woven Sarong Skirt.
 * Islander diagonal-twill woven wrap sarong with cowrie-shell waist beads, asymmetric split hem,
 * grass-fringe border, and compact right-hip woven pouch suspended from the waist tie.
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

const PWS_ID = 'c4_pi_garment_pandanus_woven_sarong_skirt';
const PWS_LABEL = 'Pandanus Woven Sarong Skirt';
const STEP = 0.01;
const GAP = 0.025;
const MATS = Object.freeze(['fabric', 'silk', 'glaze', 'timber']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: PWS_ID,
  entryId: PWS_ID,
  label: PWS_LABEL,
  labelZh: '露兜草编开衩纱笼裙',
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
  voxelSizeMeters: STEP,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R', 'CALF_L', 'CALF_R']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['waist_open', 'hem_open', 'side_slit_L', 'side_slit_R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/pelagic_coral_sanctuary_regatta/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function islandPalette(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const teal = normalizeHexNumber(s.primary, 0x287870);
  const ochre = normalizeHexNumber(s.secondary, 0xd8a656);
  const shell = normalizeHexNumber(s.accent, 0xf2ece0);
  const husk = normalizeHexNumber(s.leather, 0x6e4828);
  return {
    primary: hexNumberToString(teal),
    secondary: hexNumberToString(ochre),
    accent: hexNumberToString(shell),
    metal: hexNumberToString(shell),
    r: {
      teal,
      tealHi: scaleLinearHex(teal, 1.22),
      tealLo: scaleLinearHex(teal, 0.72),
      ochre,
      ochreLo: scaleLinearHex(ochre, 0.78),
      sand: scaleLinearHex(ochre, 1.18),
      shell,
      shellLo: scaleLinearHex(shell, 0.86),
      husk,
      huskLo: scaleLinearHex(husk, 0.76),
    },
  };
}

function twillTone(base, x, y, z) {
  const p = (((x >> 1) ^ (y >> 1)) + (z >> 1)) & 3;
  if (p === 0) return scaleLinearHex(base, 1.09);
  if (p === 2) return scaleLinearHex(base, 0.87);
  return base;
}

function buildSarongWearable(o = {}) {
  const pal = islandPalette(o);
  const r = pal.r;
  const parts = {
    pelvis: [],
    'thigh.L': [],
    'thigh.R': [],
    'shin.L': [],
    'shin.R': [],
  };
  const used = new Set();

  function stamp(x, y, z, colHex, mat, bone, _region) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    const key = `${ix}_${iy}_${iz}`;
    if (used.has(key)) return;
    used.add(key);
    parts[bone].push({
      x: ix,
      y: iy,
      z: iz,
      color: colHex >>> 0,
      material: mat,
      bone,
      region: regionByBone[bone] || _region,
    });
  }

  const regionByBone = {
    pelvis: 'PELVIS',
    'thigh.L': 'THIGH_L',
    'thigh.R': 'THIGH_R',
    'shin.L': 'SHIN_L',
    'shin.R': 'SHIN_R',
  };
  for (let y = 91; y <= 98; y += 1) {
    const f = (y - 89) / 9;
    const stepFlare = y <= 92 ? (92 - y) * 0.45 : 0;
    const rxIn = 18.4 - f * 0.6 + stepFlare * 0.5;
    const rzIn = 11.4 - f * 0.4 + stepFlare;
    const rx = rxIn + 1.8;
    const rz = rzIn + 1.8;
    for (let z = -15; z <= 14; z += 1) {
      for (let x = -22; x <= 21; x += 1) {
        const dx = x + 0.5;
        const dz = z + 1.0;
        if (Math.abs(dx / rx) ** 4 + Math.abs(dz / rz) ** 4 > 1.0) continue;
        if (Math.abs(dx / rxIn) ** 4 + Math.abs(dz / rzIn) ** 4 < 1.0) continue;

        const isBead = y === 94 && dz > 6 && Math.abs(Math.round(dx)) % 4 === 0;
        const isRopeBand = y >= 92 && y <= 95;
        const isTrim = y === 97 || y === 98;
        let col = twillTone(r.teal, x, y, z);
        let mat = 'fabric';
        if (isBead) {
          col = r.shell;
          mat = 'glaze';
        } else if (isRopeBand) {
          col = twillTone(r.husk, x, y, z);
          mat = 'timber';
        } else if (isTrim) {
          col = twillTone(r.ochre, x, y, z);
          mat = 'silk';
        }
        stamp(x, y, z, col, mat, 'pelvis', 'waist_sash');
      }
    }
  }

  // 2. Right-hip compact woven pandanus pouch hanging from waist sash (pelvis-bound, connected)
  for (let y = 84; y <= 94; y += 1) {
    const px = 19;
    const pzMax = y >= 91 ? 2 : 3;
    const thickness = y >= 91 ? 2 : 3;
    for (let z = -3; z <= pzMax; z += 1) {
      for (let t = 0; t < thickness; t += 1) {
        const x = px + t;
        const isToggle = y === 89 && z === 0 && t === thickness - 1;
        const isStripe = y === 86 || y === 92;
        const col = isToggle ? r.shell : (isStripe ? twillTone(r.ochre, x, y, z) : twillTone(r.husk, x, y, z));
        const mat = isToggle ? 'glaze' : (isStripe ? 'silk' : 'timber');
        stamp(x, y, z, col, mat, 'pelvis', 'hip_pouch');
      }
    }
  }

  // 3. Asymmetric woven wrap sarong panels split cleanly L/R across thigh (y = 45..88) and shin (y = 28..44)
  for (let y = 28; y <= 88; y += 1) {
    const t = (88 - y) / 60;
    const isShin = y <= 44;
    const rxIn = 18.0 + t * 3.0;
    const rzIn = 10.6 + t * 2.6;
    const rx = rxIn + 1.8;
    const rz = rzIn + 1.8;

    for (let z = -17; z <= 16; z += 1) {
      for (let x = -24; x <= 23; x += 1) {
        const dx = x + 0.5;
        const dz = z + 1.0;
        const dOut = Math.abs(dx / rx) ** 4 + Math.abs(dz / rz) ** 4;
        if (dOut > 1.0) continue;
        const dIn = Math.abs(dx / rxIn) ** 4 + Math.abs(dz / rzIn) ** 4;
        if (dIn < 1.0) continue;

        // Open deep lateral side slits below y=78 for stride clearance
        if (y <= 78 && Math.abs(dz) < 3.6 && Math.abs(dx) > rx - 5.2) continue;

        // Asymmetric diagonal front wrap step near lower hem
        if (y <= 34 && dz > 2 && dx < -4 && (y < 31 + Math.round((-dx - 4) * 0.2))) continue;

        const side = x < 0 ? -1 : 1;
        const bone = isShin ? (side < 0 ? 'shin.L' : 'shin.R') : (side < 0 ? 'thigh.L' : 'thigh.R');
        const region = isShin ? (side < 0 ? 'sarong_hem_L' : 'sarong_hem_R') : (side < 0 ? 'sarong_L' : 'sarong_R');

        const isFringe = y <= 31;
        const isLowerBand = y >= 32 && y <= 36;
        const isMidBand = y >= 58 && y <= 61;
        const isCowrieHem = y === 35 && (Math.abs(x) % 5 === 0) && Math.abs(dz) > 5;
        const weaveDiag = ((Math.abs(x) + y) % 8) < 2;

        let col = weaveDiag ? twillTone(r.tealHi, x, y, z) : twillTone(r.teal, x, y, z);
        let mat = 'fabric';
        if (isCowrieHem) {
          col = r.shell;
          mat = 'glaze';
        } else if (isFringe) {
          const gap = (Math.abs(x) + Math.abs(z)) & 1;
          if (gap && y < 30) continue;
          col = twillTone(y === 28 ? r.shellLo : r.sand, x, y, z);
          mat = y === 28 ? 'glaze' : 'silk';
        } else if (isLowerBand || isMidBand) {
          col = twillTone((y & 1) ? r.ochre : r.ochreLo, x, y, z);
          mat = 'silk';
        } else if (dz < -2) {
          col = twillTone(r.tealLo, x, y, z);
        }
        stamp(x, y, z, col, mat, bone, region);
      }
    }
  }

  return {
    wearable: {
      id: PWS_ID,
      name: PWS_LABEL,
      voxelSizeMeters: STEP,
      hostSlot: 'lower_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_bottom',
      layer: 2,
      occludesBodyRegions: [],
      wearableParts: Object.entries(parts)
        .filter(([, voxels]) => voxels.length > 0)
        .map(([bone, voxels]) => ({ bone, voxels })),
    },
    pal,
  };
}

function makeCraftGrid(wearable, lodLevel) {
  const list = [];
  for (const part of wearable.wearableParts) {
    for (const item of part.voxels) list.push(item);
  }
  let xLo = Infinity, xHi = -Infinity, yLo = Infinity, yHi = -Infinity, zLo = Infinity, zHi = -Infinity;
  for (const item of list) {
    if (item.x < xLo) xLo = item.x;
    if (item.x > xHi) xHi = item.x;
    if (item.y < yLo) yLo = item.y;
    if (item.y > yHi) yHi = item.y;
    if (item.z < zLo) zLo = item.z;
    if (item.z > zHi) zHi = item.z;
  }
  const g = new VoxelCraftGrid(xHi - xLo + 5, yHi - yLo + 5, zHi - zLo + 5, {
    voxelSizeMeters: STEP,
    materialKeys: MATS,
  });
  const mKey = { fabric: 1, silk: 2, glaze: 3, timber: 4 };
  for (const item of list) {
    if (lodLevel >= 1 && (item.y & 1)) continue;
    g.set(item.x - xLo + 2, item.y - yLo + 2, item.z - zLo + 2, item.color >>> 0, mKey[item.material] || 1);
  }
  return g;
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, pal } = buildSarongWearable(o);
  if (o.mode === 'wearable') return wearable;

  const lod = (o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const g = makeCraftGrid(wearable, lod);
  const handle = buildCraftAssetHandle(PWS_ID, g, {
    lodLevel: lod,
    id: PWS_ID,
    entryId: PWS_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    requiredBones: ['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R'],
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  });
  return {
    ...handle,
    wearable,
    grid: g,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
