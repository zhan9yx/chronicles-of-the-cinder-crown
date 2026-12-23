/**
 * @file src/content/packs/wardrobe/wave10c_v2/c2_ward_hat_astral_starlight_circlet.js
 * Wave-27C Hero Wearable v3 Headwear Hat (L2): Astral Starlight Circlet.
 * Open hollow forged-metal royal brow circlet crowned with sweeping celestial
 * spire prongs, rear filigree arches, and a radiant sapphire starlight gem.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const CIRCLET_ID = 'c2_ward_hat_astral_starlight_circlet';
const STEP_M = 0.01;
const MATS = Object.freeze(['forged_metal', 'emissive_rune', 'glass']);
const MAT_LUT = Object.freeze({ forged_metal: 1, emissive_rune: 2, glass: 3 });

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: CIRCLET_ID,
  entryId: CIRCLET_ID,
  label: 'Astral Starlight Circlet',
  labelZh: '星辉银冕额环',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlot: 'hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  voxelSizeMeters: STEP_M,
  materialId: 'forged_metal',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  occludesBodyRegions: Object.freeze([]),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  hairCoexistence: 'hair.under_hat',
  sourceRefPath: 'src/content/packs/wardrobe/wave10c_v2/c2_ward_hat_astral_starlight_circlet.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function mixShade(rgb, factor) {
  const r = Math.max(0, Math.min(255, Math.round(((rgb >> 16) & 255) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(((rgb >> 8) & 255) * factor)));
  const b = Math.max(0, Math.min(255, Math.round((rgb & 255) * factor)));
  return (r << 16) | (g << 8) | b;
}

function getCircletColors(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const silver = normalizeHexNumber(s.metal, 0xd4e0f2);
  const star = normalizeHexNumber(s.accent, 0x72dbff);
  const crystal = normalizeHexNumber(s.secondary, 0x3582d4);
  return {
    primary: hexNumberToString(silver),
    secondary: hexNumberToString(crystal),
    accent: hexNumberToString(star),
    metal: hexNumberToString(silver),
    silver,
    steel: mixShade(silver, 0.56),
    star,
    crystal,
  };
}

function buildPolarArc(buf, cx, cz, colors) {
  // Open brow band y=173..175 hugging the outer head halo with generous clearance
  const samples = 144;
  for (let i = 0; i < samples; i += 1) {
    const theta = (i / samples) * Math.PI * 2;
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const rx = 12.5;
    const rz = 14.0;
    const bx = cx + sinT * rx;
    const bz = cz + cosT * rz;

    for (let y = 173; y <= 175; y += 1) {
      const wave = 0.90 + 0.12 * Math.cos(theta * 12);
      const isEdge = y === 173 || y === 175;
      const col = isEdge ? mixShade(colors.steel, 0.95 + wave * 0.14) : mixShade(colors.silver, wave * 1.04);
      buf.set(Math.round(bx), y, Math.round(bz), col, 'forged_metal');
      // Add radial thickness outward so band reads crisply in 3/4 and profile views
      buf.set(Math.round(bx + sinT * 0.95), y, Math.round(bz + cosT * 0.95), mixShade(colors.silver, wave * 0.94), 'forged_metal');
    }

    // Back filigree scalloped arch (rear arc around theta ~ PI)
    const backAlign = -cosT;
    if (backAlign > 0.35 && Math.cos(theta * 10) > 0.25) {
      buf.set(Math.round(bx), 176, Math.round(bz), mixShade(colors.silver, 1.02), 'forged_metal');
      if (Math.cos(theta * 10) > 0.72) {
        buf.set(Math.round(bx), 177, Math.round(bz), mixShade(colors.crystal, 1.05), 'glass');
      }
    }
  }
}

function extrudeSpireBlade(buf, cx, cz, theta, height, halfArcDeg, flareOut, colors) {
  const radSteps = 28;
  for (let h = 0; h <= height; h += 1) {
    const f = h / Math.max(1, height);
    const arcSpan = ((halfArcDeg * (1 - f * 0.85)) * Math.PI) / 180;
    const rx = 12.8 + f * flareOut;
    const rz = 14.3 + f * flareOut;
    for (let j = -radSteps; j <= radSteps; j += 1) {
      const a = theta + (j / radSteps) * arcSpan;
      const px = Math.round(cx + Math.sin(a) * rx);
      const pz = Math.round(cz + Math.cos(a) * rz);
      const py = 175 + h;
      const isEdge = Math.abs(j) >= radSteps - 4;
      const col = isEdge
        ? mixShade(colors.silver, 1.04 - f * 0.08)
        : mixShade(colors.steel, 1.06 + f * 0.24);
      buf.set(px, py, pz, col, 'forged_metal');
      if (f > 0.65 && Math.abs(j) <= 3) {
        buf.set(px, py, pz, mixShade(colors.star, 0.94 + f * 0.14), 'emissive_rune');
      }
    }
  }
}

function mountFacetedStar(buf, cx, cz, colors) {
  // Prominent radiant sapphire-cyan diamond star perched on the front spire (facing +Z)
  const centerY = 181;
  const zBase = Math.round(cz + 15.2);
  for (let dy = -4; dy <= 4; dy += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      const manh = Math.abs(dx) + Math.abs(dy);
      if (manh > 4) continue;
      const px = Math.round(cx + dx);
      const py = centerY + dy;
      if (manh <= 1) {
        buf.set(px, py, zBase + 1, mixShade(colors.star, 1.08), 'emissive_rune');
        buf.set(px, py, zBase, mixShade(colors.star, 0.96), 'emissive_rune');
      } else if (manh === 2) {
        buf.set(px, py, zBase + 1, mixShade(colors.crystal, 1.05), 'glass');
        buf.set(px, py, zBase, mixShade(colors.star, 0.92), 'emissive_rune');
      } else {
        buf.set(px, py, zBase, mixShade(colors.silver, 1.02 - manh * 0.04), 'forged_metal');
      }
    }
  }
  // Paired flanking mini star pips on side spires
  for (const s of [-1, 1]) {
    const sx = Math.round(cx + s * 10.2);
    const sz = Math.round(cz + 10.0);
    buf.set(sx, 179, sz, mixShade(colors.star, 0.98), 'emissive_rune');
    buf.set(sx, 178, sz, mixShade(colors.crystal, 1.00), 'glass');
    buf.set(sx, 177, sz, mixShade(colors.silver, 1.00), 'forged_metal');
  }
}

function createVoxelBuffer() {
  const entries = new Map();
  return {
    set(x, y, z, color, material) {
      const xi = Math.round(x);
      const yi = Math.round(y);
      const zi = Math.round(z);
      if (yi < 0) return;
      entries.set(`${xi},${yi},${zi}`, {
        x: xi,
        y: yi,
        z: zi,
        color: color & 0xffffff,
        material,
        bone: 'head',
        region: 'HEAD',
      });
    },
    values() {
      return Array.from(entries.values());
    },
  };
}

function buildCircletVoxels(colors) {
  const buf = createVoxelBuffer();
  const cx = -0.5;
  const cz = -1.0;

  buildPolarArc(buf, cx, cz, colors);
  // Central tall crown spire
  extrudeSpireBlade(buf, cx, cz, 0, 15, 22, 1.1, colors);
  // Primary paired wing spires
  extrudeSpireBlade(buf, cx, cz, 0.72, 10, 15, 1.4, colors);
  extrudeSpireBlade(buf, cx, cz, -0.72, 10, 15, 1.4, colors);
  // Secondary temple spires
  extrudeSpireBlade(buf, cx, cz, 1.38, 6, 11, 1.0, colors);
  extrudeSpireBlade(buf, cx, cz, -1.38, 6, 11, 1.0, colors);
  // Radiant front star gem + flanking crystal pips
  mountFacetedStar(buf, cx, cz, colors);

  return buf.values();
}

function rasterizeGrid(voxels, halfRes) {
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

  const div = halfRes ? 2 : 1;
  const grid = new VoxelCraftGrid(
    Math.max(1, Math.ceil((maxX - minX + 1) / div) + 2),
    Math.max(1, Math.ceil((maxY - minY + 1) / div) + 2),
    Math.max(1, Math.ceil((maxZ - minZ + 1) / div) + 2),
    { voxelSizeMeters: STEP_M * div, materialKeys: MATS },
  );
  const used = new Set();
  for (const v of voxels) {
    const gx = Math.floor((v.x - minX) / div) + 1;
    const gy = Math.floor((v.y - minY) / div) + 1;
    const gz = Math.floor((v.z - minZ) / div) + 1;
    const k = `${gx},${gy},${gz}`;
    if (halfRes && used.has(k)) continue;
    used.add(k);
    grid.set(gx, gy, gz, v.color, MAT_LUT[v.material] || 1);
  }
  return grid;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const colors = getCircletColors(o);
  const voxels = buildCircletVoxels(colors);
  const wearable = {
    id: CIRCLET_ID,
    name: CIRCLET_ID,
    voxelSizeMeters: STEP_M,
    hostSlot: 'headwear_hat',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hat',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels }],
  };

  if (o.mode === 'wearable') {
    return wearable;
  }

  const lod = o.lodLevel >= 1 || o.lod === 1 ? 1 : 0;
  const grid = rasterizeGrid(voxels, lod >= 1);
  const dyePalette = {
    primary: colors.primary,
    secondary: colors.secondary,
    accent: colors.accent,
    metal: colors.metal,
  };
  const garmentMeta = { ...ASSET_ENTRY, voxelSizeMeters: STEP_M };
  const handle = buildCraftAssetHandle(CIRCLET_ID, grid, {
    lodLevel: lod,
    id: CIRCLET_ID,
    entryId: CIRCLET_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    materialId: 'forged_metal',
    hairCoexistence: 'hair.under_hat',
    garmentMeta,
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MATS,
    dyePalette,
    garmentMeta,
    meta: garmentMeta,
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
