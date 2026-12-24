/**
 * @file src/content/packs/wardrobe/wave11c_v2/c7_cloth_sash_draped_blessing_stole.js
 * Wave-27F Hero Wearable v3 Belt (L3): Draped Blessing Waist Stole.
 * Asymmetric ivory-silk ceremonial sash with slanted hip knot, emissive rune
 * prayer glyphs, brass fringe tassels, and dual front draped stole tails.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const DBS_ID = 'c7_cloth_sash_draped_blessing_stole';
const VS = 0.01;
const GAP = 0.036;
const MATS = Object.freeze(['silk', 'brass', 'emissive_rune']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: DBS_ID,
  entryId: DBS_ID,
  label: 'Draped Blessing Waist Stole',
  labelZh: '圣仪金边垂巾腰带',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlot: 'belt',
  mountSlots: Object.freeze(['belt']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine']),
  requiredSockets: Object.freeze(['pelvis']),
  coverageMask: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['waist_ring']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function adjustLum(hex, f) {
  const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 0xff) * f)));
  const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 0xff) * f)));
  const b = Math.min(255, Math.max(0, Math.round((hex & 0xff) * f)));
  return (r << 16) | (g << 8) | b;
}

function resolveStolePalette(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const ivory = normalizeHexNumber(s.primary, 0xeee8d8);
  const brass = normalizeHexNumber(s.metal, 0xd8a842);
  const rune = normalizeHexNumber(s.accent, 0xffd773);
  return {
    primary: hexNumberToString(ivory),
    secondary: hexNumberToString(brass),
    accent: hexNumberToString(rune),
    metal: hexNumberToString(brass),
    ivory: [adjustLum(ivory, 0.84), adjustLum(ivory, 0.92), ivory, adjustLum(ivory, 1.04)],
    ivoryFold: [0xa39579, 0xb5a88d, 0xc8bda3, 0xd9cfb7],
    brass: [adjustLum(brass, 0.72), adjustLum(brass, 0.86), brass, adjustLum(brass, 1.12)],
    rune: [adjustLum(rune, 0.86), rune, 0xffe8a3],
  };
}

function blockTone(palette, x, y, z, sz) {
  const qx = Math.floor((x + 96) / sz);
  const qy = Math.floor((y + 96) / sz);
  const qz = Math.floor((z + 96) / sz);
  return palette[Math.abs((qx * 374761393) ^ (qy * 668265263) ^ (qz * 2147483647)) % palette.length];
}

function createStoleWearable(pal) {
  const cells = new Map();
  const stamp = (x, y, z, color, material, bone) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 89) return;
    if (bone === 'pelvis' && iy <= 93 && iz >= 3 && Math.abs(ix) >= 5 && Math.abs(ix) <= 18) return;
    const region = bone === 'spine' ? 'ABDOMEN' : 'PELVIS';
    cells.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color >>> 0, material, bone, region });
  };

  const cx = -0.5;
  const cz = -1.0;

  // 1. Asymmetric draped ivory waist sash ring dipping toward front-left hip
  for (let x = -22; x <= 21; x += 1) {
    for (let z = -15; z <= 13; z += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const outer = (dx / 20.4) ** 2 + (dz / 13.2) ** 2;
      const inner = (dx / 18.2) ** 2 + (dz / 11.2) ** 2;
      if (outer > 1.0 || inner < 1.0) continue;

      const ang = Math.atan2(dz, dx);
      const hipPull = Math.max(0, Math.cos(ang - 2.25));
      const yShift = Math.round(-1.8 * hipPull + 0.6 * Math.sin(ang * 2.0));
      const lo = 92 + yShift;
      const hi = 100 + Math.round(yShift * 0.4);
      const mid = Math.round((lo + hi) * 0.5);

      for (let y = lo; y <= hi; y += 1) {
        const bone = y >= 99 ? 'spine' : 'pelvis';
        const isEdge = y === lo || y === hi;
        const isGlyph = !isEdge && y === mid && Math.abs(Math.round(dx)) % 4 === 0 && outer > 0.86;
        const isFold = !isEdge && (y === lo + 1 || y === hi - 1);
        if (isEdge) {
          stamp(x, y, z, blockTone(pal.brass, x, y, z, 2), 'brass', bone);
        } else if (isGlyph) {
          stamp(x, y, z, blockTone(pal.rune, x, y, z, 2), 'emissive_rune', bone);
        } else {
          stamp(x, y, z, blockTone(isFold ? pal.ivoryFold : pal.ivory, x, y, z, 3), 'silk', bone);
        }
      }
    }
  }

  // 2. Sculpted front-left hip knot gathering the draped sash
  const kx = -11.5;
  const ky = 93.0;
  const kz = 10.5;
  for (let y = 89; y <= 97; y += 1) {
    for (let x = -16; x <= -7; x += 1) {
      for (let z = 7; z <= 14; z += 1) {
        const ndx = (x - kx) / 4.4;
        const ndy = (y - ky) / 3.9;
        const ndz = (z - kz) / 3.2;
        if (ndx * ndx + ndy * ndy + ndz * ndz > 1.0) continue;
        const cinch = Math.abs((x - kx) * 0.65 + (y - ky) * 0.75) < 0.9;
        const bone = y >= 99 ? 'spine' : 'pelvis';
        if (cinch) {
          stamp(x, y, z, blockTone(pal.brass, x, y, z, 2), 'brass', bone);
        } else {
          stamp(x, y, z, blockTone((y + z) % 3 === 0 ? pal.ivoryFold : pal.ivory, x, y, z, 2), 'silk', bone);
        }
      }
    }
  }

  // 3. Primary long fringed blessing stole hanging down front-left thigh (y=48..90)
  for (let i = 0; i <= 42; i += 1) {
    const t = i / 42;
    const y = 90 - i;
    const scx = -10.5 + Math.sin(t * Math.PI * 0.85) * 3.6 + t * 2.2;
    const scz = 14.5 + (t > 0.25 ? 1.0 : 0.0) + Math.sin(t * Math.PI) * 0.6;
    const hw = 3.1 + t * 1.4;
    const bone = 'pelvis';

    for (let off = -Math.ceil(hw); off <= Math.ceil(hw); off += 1) {
      if (Math.abs(off) > hw) continue;
      const ix = Math.round(scx + off);
      if (ix > -1) continue;
      const tipCut = 48 + Math.round((off + hw) * 0.35);
      if (y < tipCut) continue;
      const isFringe = y <= tipCut + 1;
      if (isFringe && Math.abs(Math.round(off)) % 2 === 1 && y === tipCut) continue;

      const isBorder = Math.abs(off) >= hw - 1.0 || y === tipCut + 2 || isFringe;
      const isCross = !isBorder && (
        (i >= 14 && i <= 26 && Math.abs(off) < 0.9) ||
        (i === 19 && Math.abs(off) <= 2.3) ||
        (i === 33 && Math.abs(off) <= 2.5)
      );

      for (const dz of [0, 1]) {
        const iz = Math.round(scz + dz);
        if (isBorder) {
          stamp(ix, y, iz, blockTone(pal.brass, ix, y, iz, 2), 'brass', bone);
        } else if (isCross) {
          stamp(ix, y, iz, blockTone(pal.rune, ix, y, iz, 2), 'emissive_rune', bone);
        } else {
          stamp(ix, y, iz, blockTone(pal.ivory, ix, y, iz, 3), 'silk', bone);
        }
      }
    }
  }

  // 4. Secondary shorter outer fringed tail sweeping left down thigh.L (y=60..90)
  for (let i = 0; i <= 30; i += 1) {
    const t = i / 30;
    const y = 90 - i;
    const scx = -13.5 - t * 3.8;
    const scz = 11.2 + Math.sin(t * Math.PI * 0.8) * 1.1;
    const hw = 2.2 + t * 0.8;
    const bone = 'pelvis';

    for (let off = -Math.ceil(hw); off <= Math.ceil(hw); off += 1) {
      if (Math.abs(off) > hw) continue;
      const ix = Math.round(scx + off);
      if (ix > -1) continue;
      const tipCut = 60 + Math.round((hw - off) * 0.4);
      if (y < tipCut) continue;
      const isFringe = y <= tipCut + 1;
      if (isFringe && Math.abs(Math.round(off)) % 2 === 1 && y === tipCut) continue;

      const isBorder = Math.abs(off) >= hw - 0.9 || isFringe || y === tipCut + 2;
      const isChevron = !isBorder && (i === 10 || i === 18) && Math.abs(off) <= 1.5;

      for (const dz of [0, 1]) {
        const iz = Math.round(scz + dz);
        if (isBorder) {
          stamp(ix, y, iz, blockTone(pal.brass, ix, y, iz, 2), 'brass', bone);
        } else if (isChevron) {
          stamp(ix, y, iz, blockTone(pal.rune, ix, y, iz, 2), 'emissive_rune', bone);
        } else {
          stamp(ix, y, iz, blockTone(pal.ivoryFold, ix, y, iz, 3), 'silk', bone);
        }
      }
    }
  }

  const partsMap = new Map();
  for (const v of cells.values()) {
    if (!partsMap.has(v.bone)) partsMap.set(v.bone, []);
    partsMap.get(v.bone).push(v);
  }
  const wearableParts = [];
  for (const bone of ['pelvis', 'spine']) {
    if (partsMap.has(bone)) wearableParts.push({ bone, voxels: partsMap.get(bone) });
  }
  return {
    id: DBS_ID,
    name: DBS_ID,
    voxelSizeMeters: VS,
    hostSlot: 'waist_ornament',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'belt',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts,
  };
}

function voxelsToGrid(voxels, lod) {
  const step = lod >= 1 ? 2 : 1;
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    const x = Math.floor(v.x / step);
    const y = Math.floor(v.y / step);
    const z = Math.floor(v.z / step);
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (z < minZ) minZ = z;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
    if (z > maxZ) maxZ = z;
  }
  const g = new VoxelCraftGrid(maxX - minX + 3, maxY - minY + 3, maxZ - minZ + 3, {
    voxelSizeMeters: VS * step,
    materialKeys: MATS,
  });
  for (const v of voxels) {
    const gx = Math.floor(v.x / step) - minX + 1;
    const gy = Math.floor(v.y / step) - minY + 1;
    const gz = Math.floor(v.z / step) - minZ + 1;
    const idx = MATS.indexOf(v.material) + 1;
    g.set(gx, gy, gz, v.color, idx > 0 ? idx : 1);
  }
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = resolveStolePalette(o);
  const wearable = createStoleWearable(pal);
  if (o.mode === 'wearable') return wearable;

  const lod = o.lodLevel >= 1 || o.lod >= 1 ? 1 : 0;
  const flat = wearable.wearableParts.flatMap((p) => p.voxels);
  const g = voxelsToGrid(flat, lod);
  const dyePalette = {
    primary: pal.primary,
    secondary: pal.secondary,
    accent: pal.accent,
    metal: pal.metal,
  };
  const handle = buildCraftAssetHandle(DBS_ID, g, {
    lodLevel: lod,
    id: DBS_ID,
    entryId: DBS_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlots: ['belt'],
    layer: 3,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT13',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS * (lod >= 1 ? 2 : 1) },
  });
  const stats = {
    ...(handle.stats || {}),
    drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? MATS.length,
  };
  return {
    ...handle,
    stats,
    wearable,
    grid: g,
    materialKeys: MATS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
