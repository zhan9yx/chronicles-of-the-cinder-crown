/**
 * @file src/content/packs/wardrobe/wave15a_v2/c6_rc_scarf_plaid_wrap.js
 * Wave-27D Hero Wearable v3 (outer_top, L3): Plaid Wrap Scarf & Knit Pullover.
 * Highland tartan plaid scarf coiled richly around the collar with draped fringed
 * front and back tails and a brass brooch pin, layered over a ribbed cream knit vest.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const PLAID_ID = 'c6_rc_scarf_plaid_wrap';
const VOX_M = 0.01;
const SHELL_GAP = 0.036;
const PLAID_MATS = Object.freeze(['fabric', 'silk', 'brass']);
const SAFE_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: PLAID_ID,
  entryId: PLAID_ID,
  label: 'Plaid Wrap Scarf',
  labelZh: '格纹围巾披挂上装',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: SHELL_GAP,
  clearanceM: SHELL_GAP,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN']),
  preserveMask: SAFE_ZONES,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function highlandPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const crimson = normalizeHexNumber(s.primary, 0x912628);
  const pine = normalizeHexNumber(s.secondary, 0x264e38);
  const cream = normalizeHexNumber(s.accent, 0xdcd0b6);
  const brass = normalizeHexNumber(s.metal, 0xcba044);

  return {
    primary: hexNumberToString(crimson),
    secondary: hexNumberToString(pine),
    accent: hexNumberToString(cream),
    metal: hexNumberToString(brass),
    crimsonScale: [scaleLinearHex(crimson, 1.18), crimson, scaleLinearHex(crimson, 0.72)],
    pineScale: [scaleLinearHex(pine, 1.22), pine, scaleLinearHex(pine, 0.70)],
    creamScale: [scaleLinearHex(cream, 1.08), cream, scaleLinearHex(cream, 0.80), scaleLinearHex(cream, 0.68)],
    brassScale: [scaleLinearHex(brass, 1.22), brass, scaleLinearHex(brass, 0.74)],
  };
}

function tartanWeave(x, y, z, pal) {
  const u = ((x % 7) + 7) % 7;
  const v = ((y % 7) + 7) % 7;
  const tone = Math.abs((Math.floor(x / 2) + Math.floor(y / 2) + Math.floor(z / 2)) % 3);
  if (u === 0 || v === 0) return { color: pal.brassScale[tone === 0 ? 0 : 1], material: 'silk' };
  if (u < 3 && v < 3) return { color: pal.pineScale[tone], material: 'fabric' };
  if (u === 3 || v === 3) return { color: pal.creamScale[tone], material: 'silk' };
  return { color: pal.crimsonScale[tone], material: 'fabric' };
}

function bodyClear(x, y, z) {
  if (y >= 116 && y <= 149 && x >= -19 && x <= 18 && z >= -11 && z <= 10) return false;
  if (y >= 99 && y <= 115 && x >= -16 && x <= 15 && z >= -10 && z <= 8) return false;
  if (y >= 144 && y <= 158 && x >= -6 && x <= 5 && z >= -7 && z <= 2) return false;
  if (y >= 139 && y <= 144 && ((x >= -20 && x <= -16) || (x >= 15 && x <= 19)) && z >= -7 && z <= 4) return false;
  if (y >= 112 && y <= 143 && x >= -31 && x <= -18 && z >= -8 && z <= 4) return false;
  if (y >= 112 && y <= 143 && x >= 17 && x <= 30 && z >= -8 && z <= 4) return false;
  return true;
}

function sculptPlaidWrap(pal) {
  const map = new Map();
  const put = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0 || !bodyClear(ix, iy, iz)) return;
    map.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone,
      region,
    });
  };

  const cx = -0.5;
  const cz = -0.5;

  // 1a. Solid chamfered ribbed waist hem band around spine (y=106..112)
  for (let y = 106; y <= 112; y += 1) {
    for (let z = -12; z <= 10; z += 1) {
      for (let x = -18; x <= 17; x += 1) {
        const outsideSpine = x <= -17 || x >= 16 || z <= -11 || z >= 9;
        if (!outsideSpine) continue;
        if ((x <= -18 || x >= 17) && (z <= -12 || z >= 10)) continue;
        const isRib = Math.abs(x) % 3 === 0;
        const shade = y <= 109 ? (isRib ? 3 : 2) : (isRib ? 2 : 1);
        put(x, y, z, pal.creamScale[shade], 'fabric', 'spine', 'ABDOMEN');
      }
    }
  }

  // 1b. Ribbed cream knit pullover vest base (y=110..149)
  for (let y = 110; y <= 149; y += 1) {
    let rxO;
    let rzO;
    if (y <= 115) {
      const t = (115 - y) / 9;
      rxO = 20.4 + t * 0.6;
      rzO = 13.0 + t * 0.4;
    } else if (y <= 141) {
      const t = (y - 115) / 26;
      rxO = 21.4 + Math.sin(t * Math.PI * 0.85) * 0.7;
      rzO = 13.4 + Math.sin(t * Math.PI * 0.85) * 0.5;
    } else {
      const t = (y - 141) / 8;
      rxO = 21.2 - t * 4.5;
      rzO = 13.4 - t * 1.4;
    }
    const wall = y <= 112 ? 3.0 : 2.2;
    const bone = y <= 115 ? 'spine' : 'chest';

    for (let z = Math.floor(cz - rzO - 1); z <= Math.ceil(cz + rzO + 1); z += 1) {
      for (let x = Math.floor(cx - rxO - 1); x <= Math.ceil(cx + rxO + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rxO) ** 2 + (dz / rzO) ** 2 > 1.0) continue;
        if ((dx / (rxO - wall)) ** 2 + (dz / (rzO - wall)) ** 2 < 1.0) continue;

        // Open scalloped armholes clearing upper arms cleanly in all poses
        if (y >= 113 && y <= 143 && Math.abs(dx) >= 16.0 && dz > -9.5 && dz < 7.0) continue;

        const isHem = y <= 110;
        const isRib = Math.abs(Math.round(dx)) % 3 === 0;
        const shade = isHem ? (isRib ? 3 : 2) : (isRib ? 2 : (dz < -2 ? 1 : 0));
        const reg = bone === 'spine' ? 'ABDOMEN' : (z < -1 ? 'BACK' : 'CHEST');
        put(x, y, z, pal.creamScale[shade], 'fabric', bone, reg);
      }
    }
  }

  // 2. Coiled highland tartan scarf collar wrapping high around shoulders & neck (y=143..154)
  for (let y = 143; y <= 154; y += 1) {
    const f = (y - 143) / 11;
    const swell = Math.sin(f * Math.PI) * 2.1;
    const rx = 14.5 - f * 2.5 + swell;
    const rz = 12.2 - f * 1.6 + swell;
    const steps = Math.ceil(Math.PI * 2 * Math.max(rx, rz) * 1.9);
    for (let i = 0; i < steps; i += 1) {
      const a = (i / steps) * Math.PI * 2;
      const fold = Math.sin(a * 4 + f * 3.8) * 0.65;
      for (let t = 0; t < 3; t += 1) {
        const px = cx + Math.cos(a) * (rx + fold - t * 0.85);
        const pz = cz + Math.sin(a) * (rz + fold - t * 0.85);
        const weave = tartanWeave(Math.round(px), y, Math.round(pz), pal);
        put(px, y, pz, weave.color, weave.material, 'chest', pz < -1 ? 'BACK' : 'CHEST');
      }
    }
  }

  // 3. Long draped plaid front-left chest tail (y=114..145, z=12..14) with fringed tassels + brass brooch
  for (let y = 114; y <= 145; y += 1) {
    const sway = Math.sin((145 - y) * 0.14) * 1.4;
    const isFringe = y <= 117;
    for (let dx = -3; dx <= 4; dx += 1) {
      if (isFringe && Math.abs(dx) % 2 === 1) continue;
      const px = Math.round(cx - 5.5 + dx - sway * 0.45);
      for (let z = 12; z <= 14; z += 1) {
        if (isFringe) {
          put(px, y, z, pal.brassScale[1], 'silk', y <= 115 ? 'spine' : 'chest', y <= 115 ? 'ABDOMEN' : 'CHEST');
        } else {
          const isBrooch = z === 14 && y >= 139 && y <= 142 && dx >= -1 && dx <= 2;
          if (isBrooch) {
            const center = y === 140 && (dx === 0 || dx === 1);
            put(px, y, z, pal.brassScale[center ? 0 : 1], 'brass', 'chest', 'CHEST');
          } else {
            const w = tartanWeave(px, y, z, pal);
            put(px, y, z, w.color, w.material, y <= 115 ? 'spine' : 'chest', y <= 115 ? 'ABDOMEN' : 'CHEST');
          }
        }
      }
    }
  }

  // 4. Draped plaid back-right tail (y=120..145, z=-15..-13) with ochre fringe
  for (let y = 120; y <= 145; y += 1) {
    const sway = Math.sin((145 - y) * 0.12) * 1.2;
    const isFringe = y <= 123;
    for (let dx = -3; dx <= 3; dx += 1) {
      if (isFringe && Math.abs(dx) % 2 === 0) continue;
      const px = Math.round(cx + 5.5 + dx + sway * 0.4);
      for (let z = -15; z <= -13; z += 1) {
        if (isFringe) {
          put(px, y, z, pal.brassScale[2], 'silk', 'chest', 'BACK');
        } else {
          const w = tartanWeave(px, y, z, pal);
          put(px, y, z, w.color, w.material, 'chest', 'BACK');
        }
      }
    }
  }

  return [...map.values()];
}

function assembleWearable(pal) {
  const list = sculptPlaidWrap(pal);
  const buckets = new Map();
  for (const v of list) {
    if (!buckets.has(v.bone)) buckets.set(v.bone, []);
    buckets.get(v.bone).push(v);
  }
  return {
    id: PLAID_ID,
    name: 'Plaid Wrap Scarf',
    voxelSizeMeters: VOX_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: [...buckets.entries()].map(([bone, voxels]) => ({ bone, voxels })),
  };
}

function buildGridFromList(voxels, scale) {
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
  const pad = 2;
  const grid = new VoxelCraftGrid(
    Math.max(4, Math.ceil((maxX - minX + 1) / scale) + pad * 2),
    Math.max(4, Math.ceil((maxY - minY + 1) / scale) + pad * 2),
    Math.max(4, Math.ceil((maxZ - minZ + 1) / scale) + pad * 2),
    { voxelSizeMeters: VOX_M * scale, materialKeys: PLAID_MATS },
  );
  const matMap = new Map(PLAID_MATS.map((m, i) => [m, i + 1]));
  for (const v of voxels) {
    grid.set(
      Math.floor((v.x - minX) / scale) + pad,
      Math.floor((v.y - minY) / scale) + pad,
      Math.floor((v.z - minZ) / scale) + pad,
      v.color,
      matMap.get(v.material) || 1,
    );
  }
  return grid;
}

export function buildVisual(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = highlandPalette(cfg);
  const wearable = assembleWearable(pal);
  if (cfg.mode === 'wearable') return wearable;

  const lodLevel = (cfg.lodLevel ?? cfg.lod ?? 0) >= 1 ? 1 : 0;
  const flatVoxels = wearable.wearableParts.flatMap((p) => p.voxels);
  const grid = buildGridFromList(flatVoxels, lodLevel >= 1 ? 2 : 1);

  const handle = buildCraftAssetHandle(PLAID_ID, grid, {
    lodLevel,
    id: PLAID_ID,
    entryId: PLAID_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlot: 'outer_top',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: SHELL_GAP,
    clearanceM: SHELL_GAP,
    optTier: 'G-OPT13',
    hasSplitSkirt: false,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? PLAID_MATS.length },
    wearable,
    grid,
    materialKeys: PLAID_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
