/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_mhg_tigershark_volt_kiltskirt.js
 * Wave-27B Hero Wearable v3 (lower_outfit / outer_bottom, L2): Voltfin Tigershark Battle-Kilt.
 * Four-panel split battle-kilt cut from tiger-striped slate sharkskin, riveted iron hip belt,
 * brass shark-jaw front buckle, and luminous cyan conductive dorsal fin spines.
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

const ID = 'c11_mhg_tigershark_volt_kiltskirt';
const VS = 0.01;
const MATS = Object.freeze(['scale', 'emissive_rune', 'brass', 'iron']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  id: ID,
  entryId: ID,
  label: 'Voltfin Tigershark Battle-Kilt',
  labelZh: '虎纹鲨皮战裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'outer_bottom',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: 0.025,
  clearanceM: 0.025,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'scale',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R']),
  preserveMask: KEEP,
  occludesBodyRegions: Object.freeze([]),
  declaredOpenings: Object.freeze(['waist', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolvePalette(opt) {
  const d = opt?.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const skin = normalizeHexNumber(d.primary, 0x385268);
  const stripe = normalizeHexNumber(d.secondary, 0x1a2430);
  const volt = normalizeHexNumber(d.accent, 0x3ce5f8);
  const brass = normalizeHexNumber(d.metal, 0xc89e46);
  const iron = 0x323942;
  return {
    primary: hexNumberToString(skin),
    secondary: hexNumberToString(stripe),
    accent: hexNumberToString(volt),
    metal: hexNumberToString(brass),
    skin,
    skinLit: scaleLinearHex(skin, 1.24),
    skinMid: scaleLinearHex(skin, 0.88),
    skinDark: scaleLinearHex(skin, 0.68),
    stripe,
    stripeDeep: scaleLinearHex(stripe, 0.78),
    volt,
    voltBright: scaleLinearHex(volt, 1.22),
    voltDeep: scaleLinearHex(volt, 0.66),
    brass,
    brassLit: scaleLinearHex(brass, 1.2),
    brassDark: scaleLinearHex(brass, 0.72),
    iron,
    ironLit: scaleLinearHex(iron, 1.32),
    ironDark: scaleLinearHex(iron, 0.74),
  };
}

function shadeScale(pal, x, y, z, angle) {
  const block = ((x >> 1) * 7 + (y >> 1) * 11 + (z >> 1) * 5) & 3;
  const band = Math.sin(y * 0.42 + angle * 5.0);
  if (band > 0.32) return block === 0 ? pal.stripeDeep : pal.stripe;
  if (block === 0) return pal.skinLit;
  if (block === 1) return pal.skin;
  if (block === 2) return pal.skinMid;
  return pal.skinDark;
}

function assignLegBone(ix, iy) {
  if (iy >= 90) return { bone: 'pelvis', region: 'PELVIS' };
  return ix < 0
    ? { bone: 'thigh.L', region: 'THIGH_L' }
    : { bone: 'thigh.R', region: 'THIGH_R' };
}

function sculptVoltKiltVoxels(pal) {
  const map = new Map();
  const cx = -0.5;
  const cz = -1.0;

  const put = (x, y, z, color, material, boneOverride, regionOverride) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    const { bone, region } = boneOverride
      ? { bone: boneOverride, region: regionOverride }
      : assignLegBone(ix, iy);
    const key = `${ix},${iy},${iz}`;
    map.set(key, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  // Heavy pelvis belt ring (y=89..98) wrapping clear of HeroBody pelvis & posed thighs
  for (let y = 89; y <= 98; y += 1) {
    const isTrim = y === 89 || y === 98;
    const rx = 21.2;
    const rz = 13.8;
    const steps = 224;
    for (let i = 0; i < steps; i += 1) {
      const ang = (i / steps) * Math.PI * 2;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const sx = Math.sign(ca) * Math.pow(Math.abs(ca), 0.78);
      const sz = Math.sign(sa) * Math.pow(Math.abs(sa), 0.78);
      const px = cx + sx * rx;
      const pz = cz + sz * rz;
      const ix = Math.round(px);
      const frontBuckle = sa > 0.86 && Math.abs(ca) < 0.25 && y >= 90 && y <= 97;
      const voltPiping = y === 93 || y === 94;
      const rivet = (i % 16 === 0) && (y === 91 || y === 96);
      const bOverride = y >= 90 ? 'pelvis' : (ix < 0 ? 'thigh.L' : 'thigh.R');
      const rOverride = y >= 90 ? 'PELVIS' : (ix < 0 ? 'THIGH_L' : 'THIGH_R');

      if (frontBuckle) {
        const jawTooth = (y === 91 || y === 96) && (ix % 2 === 0);
        put(px, y, pz, jawTooth ? pal.brassLit : (y === 93 || y === 94 ? pal.volt : pal.brass), jawTooth || y !== 93 ? 'brass' : 'emissive_rune', bOverride, rOverride);
        put(px, y, pz + 1, jawTooth ? pal.brassLit : pal.brassDark, 'brass', bOverride, rOverride);
      } else if (voltPiping && Math.abs(ca) > 0.26) {
        put(px, y, pz, ((ix >> 1) & 1) ? pal.voltBright : pal.volt, 'emissive_rune', bOverride, rOverride);
      } else if (rivet) {
        put(px, y, pz, pal.brassLit, 'brass', bOverride, rOverride);
      } else if (isTrim) {
        put(px, y, pz, pal.ironLit, 'iron', bOverride, rOverride);
      } else {
        const shade = ((ix >> 1) + (Math.round(pz) >> 1)) & 1;
        put(px, y, pz, shade ? pal.iron : pal.ironDark, 'iron', bOverride, rOverride);
      }
      // Inner lining thickness for solid silhouette
      put(cx + sx * (rx - 1.0), y, cz + sz * (rz - 1.0), pal.ironDark, 'iron', bOverride, rOverride);
    }
    // Weld centerline front & back so left/right halves are guaranteed 26-connected
    if (y >= 90) {
      const fz = Math.round(cz + rz);
      const bz = Math.round(cz - rz);
      put(-1, y, fz, pal.brass, 'brass', 'pelvis', 'PELVIS');
      put(0, y, fz, pal.brass, 'brass', 'pelvis', 'PELVIS');
      put(-1, y, bz, pal.ironDark, 'iron', 'pelvis', 'PELVIS');
      put(0, y, bz, pal.ironDark, 'iron', 'pelvis', 'PELVIS');
    }
  }

  // Four-panel split sharkskin battle-kilt skirts (y=52..88)
  for (let y = 52; y <= 88; y += 1) {
    const t = (88 - y) / 36;
    const rx = 21.2 + t * 5.0;
    const rz = 13.8 + t * 3.6;
    const steps = 176;
    for (let i = 0; i < steps; i += 1) {
      const ang = (i / steps) * Math.PI * 2;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const sx = Math.sign(ca) * Math.pow(Math.abs(ca), 0.78);
      const sz = Math.sign(sa) * Math.pow(Math.abs(sa), 0.78);
      const px = cx + sx * rx;
      const pz = cz + sz * rz;
      const ix = Math.round(px);

      // Lateral stride slits (y=52..76) and smaller shark-fin front/back notches (y=52..64)
      if (y <= 76 && Math.abs(sa) <= 0.34) continue;
      if (y <= 64 && Math.abs(ca) <= 0.20) continue;
      // Keep strict left/right split along x=-1 / x=0 below y=88 to eliminate cross-leg clipping
      if (y <= 85 && (ix === -1 || ix === 0) && Math.abs(sa) > 0.2) {
        if (y <= 72) continue;
      }

      const hem = y <= 55;
      const subHem = y === 56 || y === 57;
      let col;
      let mat = 'scale';
      if (hem) {
        col = ((ix >> 1) & 1) ? pal.brass : pal.brassDark;
        mat = 'brass';
      } else if (subHem) {
        col = pal.voltDeep;
        mat = 'emissive_rune';
      } else {
        col = shadeScale(pal, ix, y, Math.round(pz), ang);
        mat = 'scale';
      }

      put(px, y, pz, col, mat);
      put(cx + sx * (rx - 1.0), y, cz + sz * (rz - 1.0), pal.skinDark, 'scale');
    }
  }

  // Luminous cyan dorsal fin-spine ribs mounted on the four diagonal hip seams
  const finAngles = [0.62, Math.PI - 0.62, Math.PI + 0.62, Math.PI * 2 - 0.62];
  for (const baseAng of finAngles) {
    for (let y = 58; y <= 88; y += 1) {
      const t = (88 - y) / 36;
      const flare = Math.sin(t * Math.PI) * 1.4;
      const rx = 20.4 + t * 5.2 + flare;
      const rz = 12.6 + t * 3.8 + flare * 0.7;
      const ca = Math.cos(baseAng);
      const sa = Math.sin(baseAng);
      const px = cx + ca * rx;
      const pz = cz + sa * rz;
      const ix = Math.round(px);
      const isClamp = (y % 6 === 0);
      put(px, y, pz, isClamp ? pal.brassLit : (y % 2 === 0 ? pal.voltBright : pal.volt), isClamp ? 'brass' : 'emissive_rune');
      // Attach inward to the main kilt shell for guaranteed 26-connectivity
      put(cx + ca * (rx - 1.0), y, cz + sa * (rz - 1.0), isClamp ? pal.brassDark : pal.voltDeep, isClamp ? 'brass' : 'emissive_rune');
      if (t > 0.25 && t < 0.85 && !isClamp) {
        const px2 = cx + ca * (rx + 0.9);
        const pz2 = cz + sa * (rz + 0.9);
        put(px2, y, pz2, pal.voltBright, 'emissive_rune');
      }
      void ix;
    }
  }

  return [...map.values()];
}

function buildWearable(opt) {
  const pal = resolvePalette(opt);
  const voxels = sculptVoltKiltVoxels(pal);
  const byBone = new Map();
  for (const v of voxels) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  const wearableParts = [...byBone.entries()].map(([bone, list]) => ({ bone, voxels: list }));
  return {
    id: ID,
    name: 'Voltfin Tigershark Battle-Kilt',
    voxelSizeMeters: VS,
    hostSlot: 'lower_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_bottom',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts,
  };
}

function gridFromVoxels(voxels, lodLevel) {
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
  const sx = maxX - minX + 3;
  const sy = maxY - minY + 3;
  const sz = maxZ - minZ + 3;
  const vg = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS, materialKeys: MATS });
  for (const v of voxels) {
    if (lodLevel >= 1 && (v.y & 1)) continue;
    const mi = MATS.indexOf(v.material) + 1;
    vg.set(v.x - minX + 1, v.y - minY + 1, v.z - minZ + 1, v.color, mi > 0 ? mi : 1);
  }
  return vg;
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const wearable = buildWearable(cfg);
  if (cfg.mode === 'wearable') return wearable;

  const lodLevel = (cfg.lodLevel ?? cfg.lod ?? 0) >= 1 ? 1 : 0;
  const allVox = [];
  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) allVox.push(v);
  }
  const grid = gridFromVoxels(allVox, lodLevel);
  const pal = resolvePalette(cfg);
  const garmentMeta = { ...ASSET_ENTRY, voxelSizeMeters: VS };
  const handle = buildCraftAssetHandle(ID, grid, {
    lodLevel,
    id: ID,
    entryId: ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: 0.025,
    clearanceM: 0.025,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'scale',
    garmentMeta,
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta,
    meta: garmentMeta,
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
