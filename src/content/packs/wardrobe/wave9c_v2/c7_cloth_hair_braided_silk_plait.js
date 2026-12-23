/**
 * @file src/content/packs/wardrobe/wave9c_v2/c7_cloth_hair_braided_silk_plait.js
 * Hero Wearable v3 Hair: Braided Silk Ribbon Plait (c7_cloth_hair_braided_silk_plait).
 * Center-parted obsidian-plum crown with tucked temple sweeps, thick 3-strand
 * interwoven rear plait, crimson silk ribbon helix, antique brass cuff beads,
 * and flared tassel tip. Pure-data v3 wearable schema, zero three imports.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  clamp,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const ITEM_ID = 'c7_cloth_hair_braided_silk_plait';
const VOXEL_M = 0.01;
const MAT_KEYS = Object.freeze(['silk', 'brass', 'fabric']);
const PROTECTED_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const HAIR_MODES = Object.freeze(['hair.default', 'hair.under_hat', 'hair.under_helmet']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ITEM_ID,
  entryId: ITEM_ID,
  label: 'Braided Silk Ribbon Plait',
  labelZh: '丝带编织长辫',
  hostSlot: 'hair',
  slot: 'hair',
  mountSlot: 'hair',
  mountSlots: Object.freeze(['hair']),
  layer: 1,
  layerToken: 'L1',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  voxelSizeMeters: VOXEL_M,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head', 'neck', 'chest']),
  requiredSockets: Object.freeze(['head.crown']),
  occludesBodyRegions: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: PROTECTED_ZONES,
  declaredOpenings: Object.freeze(['head', 'neck']),
  hairCoexistence: Object.freeze({
    supportedVariants: HAIR_MODES,
    neverCulls: Object.freeze(['HEAD']),
  }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/wave9c_v2/c7_cloth_hair_braided_silk_plait.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function mixRgb(a, b, t) {
  const k = clamp(t, 0, 1);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  const r = Math.round(ar + (br - ar) * k);
  const g = Math.round(ag + (bg - ag) * k);
  const bl = Math.round(ab + (bb - ab) * k);
  return ((r & 255) << 16) | ((g & 255) << 8) | (bl & 255);
}

function buildPlaitPalette(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const plumBase = normalizeHexNumber(src.primary, 0x261d2f);
  const violetSheen = normalizeHexNumber(src.secondary, 0x5d4772);
  const crimsonSilk = normalizeHexNumber(src.accent, 0xc44149);
  const brassGold = normalizeHexNumber(src.metal, 0xe4bf62);
  const deepRoot = scaleLinearHex(plumBase, 0.56);

  const strandShades = [
    deepRoot,
    mixRgb(deepRoot, plumBase, 0.5),
    plumBase,
    mixRgb(plumBase, violetSheen, 0.28),
    mixRgb(plumBase, violetSheen, 0.55),
    mixRgb(plumBase, violetSheen, 0.8),
    violetSheen,
    mixRgb(violetSheen, 0x8d72a6, 0.45),
  ];
  const ribbonShades = [
    scaleLinearHex(crimsonSilk, 0.62),
    crimsonSilk,
    mixRgb(crimsonSilk, 0xe86c70, 0.4),
    mixRgb(crimsonSilk, 0xf2938d, 0.5),
  ];
  const beadShades = [
    scaleLinearHex(brassGold, 0.62),
    brassGold,
    mixRgb(brassGold, 0xf7e19c, 0.55),
    scaleLinearHex(brassGold, 0.82),
  ];

  return {
    primary: hexNumberToString(plumBase),
    secondary: hexNumberToString(violetSheen),
    accent: hexNumberToString(crimsonSilk),
    metal: hexNumberToString(brassGold),
    strandShades,
    ribbonShades,
    beadShades,
  };
}

function isInsideHeroEnvelope(x, y, z) {
  // Exact padded exclusion matching hero_body_voxels.json head/neck/chest envelope
  if (y >= 157 && y <= 183) {
    const dx = (x + 0.5) / 11.7;
    const dy = (y - 170.2) / 13.7;
    const dz = (z + 0.9) / 13.8;
    if (dx * dx + dy * dy + dz * dz < 1.0) return true;
    // Smooth temple-forehead guard without flat horizontal ring cutoff
    const fx = (x + 0.5) / 11.2;
    const fy = (y - 173.0) / 11.2;
    const fz = (z + 1.0) / 13.4;
    if (fx * fx + fy * fy + fz * fz < 1.12) return true;
    if (y === 181 && x >= -2 && x <= 0 && z >= 7 && z <= 9) return true;
  }
  if (y >= 144 && y <= 159) {
    const nx = (x + 0.5) / 6.8;
    const nz = (z + 2.5) / 5.8;
    if (nx * nx + nz * nz < 1.0) return true;
  }
  if (y >= 115 && y <= 149) {
    if (x >= -19 && x <= 18 && z >= -11.5 && z <= 10.5) return true;
  }
  if (y >= 98 && y <= 115) {
    if (x >= -16 && x <= 15 && z >= -10.5 && z <= 8.5) return true;
  }
  return false;
}

function chooseBoneForY(y) {
  if (y >= 157) return { bone: 'head', region: 'HEAD' };
  if (y >= 144) return { bone: 'neck', region: 'NECK' };
  return { bone: 'chest', region: 'BACK' };
}

function assembleBraidedPlaitVoxels(pal, lowProfile) {
  const store = new Map();

  function put(x, y, z, color, material) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    if (isInsideHeroEnvelope(ix, iy, iz)) return;
    const { bone, region } = chooseBoneForY(iy);
    store.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  }

  const cx = -0.5;
  const cy = 171.2;
  const cz = -1.2;
  const crownRy = lowProfile ? 15.0 : 16.4;

  // 1. Sleek center-parted cranial cap hugging outside the skull
  for (let y = 160; y <= Math.ceil(cy + crownRy + 1); y += 1) {
    for (let z = -18; z <= 16; z += 1) {
      for (let x = -15; x <= 14; x += 1) {
        const dx = x - cx;
        const dy = y - cy;
        const dz = z - cz;
        const inner = (dx / 10.8) ** 2 + (dy / 12.6) ** 2 + (dz / 12.4) ** 2;
        const outer = (dx / 14.3) ** 2 + (dy / crownRy) ** 2 + (dz / 15.6) ** 2;
        if (inner < 1.0 || outer > 1.0) continue;

        // Open face completely so brow, eyes, nose, mouth, jaw are unobstructed
        if (dz > 2.2 && dy < 7.2 - 0.042 * dx * dx) continue;
        // Trim stray front forehead edge tips
        if (z >= 12 && y >= 177 && y <= 180) continue;
        // Trim behind ears lightly above nape
        if (y < 164 && z > -2) continue;

        // Subtle center part groove at top
        const partBias = (y > 177 && Math.abs(dx) < 1.4 && dz > -4) ? -2 : 0;
        const blockX = Math.floor(ixBand(x, 2));
        const blockY = Math.floor(iyBand(y, 2));
        const sheenWave = Math.round(clamp((dy + 8) / 20, 0, 1) * 5) + ((blockX + blockY) % 2) + partBias;
        const col = pal.strandShades[clamp(sheenWave, 0, pal.strandShades.length - 1)];
        put(x, y, z, col, 'silk');
      }
    }
  }

  // 2. Sculpted temple sweeps framing cheekbones and tucking smoothly behind ears
  for (const side of [-1, 1]) {
    for (let s = 0; s <= 24; s += 1) {
      const u = s / 24;
      const sx = cx + side * (11.2 - u * 0.6 + Math.sin(u * Math.PI) * 1.1);
      const sy = 175.5 - u * 16.0;
      const sz = 5.5 - u * 13.0 - Math.sin(u * Math.PI * 0.7) * 1.5;
      for (let ox = -1; ox <= 1; ox += 1) {
        for (let oy = -1; oy <= 1; oy += 1) {
          const shadeIdx = clamp(3 + Math.round((1 - u) * 3) + (ox === 0 ? 0 : -1), 0, pal.strandShades.length - 1);
          put(sx + ox, sy + oy, sz, pal.strandShades[shadeIdx], 'silk');
        }
      }
    }
  }

  // 3. Rear nape gather collar bridging skull cap cleanly into the plait
  for (let y = 158; y <= 165; y += 1) {
    const f = (165 - y) / 7;
    const w = Math.round(6.5 - f * 2.5);
    const zBack = -12.6 - f * 2.2;
    for (let x = -w; x <= w; x += 1) {
      for (let oz = 0; oz < 3; oz += 1) {
        const idx = clamp(1 + Math.floor(Math.abs(x) / 2) + (oz === 2 ? 1 : 0), 0, pal.strandShades.length - 1);
        put(cx + x, y, zBack - oz, pal.strandShades[idx], 'silk');
      }
    }
  }

  // 4. Crimson silk tie wrapping the nape gather
  for (let ang = 0; ang < 28; ang += 1) {
    const a = (ang / 28) * Math.PI * 2;
    const rx = cx + Math.cos(a) * 4.2;
    const rz = -14.8 + Math.sin(a) * 2.2;
    for (let ry = 158; ry <= 160; ry += 1) {
      const rIdx = clamp(Math.floor(ry - 158) + (Math.cos(a) > 0 ? 1 : 0), 0, pal.ribbonShades.length - 1);
      put(rx, ry, rz, pal.ribbonShades[rIdx], 'fabric');
    }
  }

  // 5. Thick 3-strand interwoven silk plait cascading down the back to y=114
  const tailSteps = lowProfile ? 60 : 96;
  const maxDrop = lowProfile ? 28 : 45;
  for (let i = 0; i <= tailSteps; i += 1) {
    const t = i / tailSteps;
    const py = 159.0 - t * maxDrop;
    const backClear = -14.6 - Math.sin(Math.min(1, t * 1.9) * Math.PI * 0.5) * 1.6 + t * 0.4;
    const px = cx + Math.sin(t * Math.PI * 1.8) * 1.0;
    const taper = t > 0.84 ? 0.62 : 1.05 - t * 0.24;

    // Interwoven 3 strands
    for (let strand = 0; strand < 3; strand += 1) {
      const theta = t * Math.PI * 11.0 + (strand * Math.PI * 2) / 3;
      const sx = px + Math.cos(theta) * 2.4 * taper;
      const sz = backClear + Math.sin(theta) * 1.7 * taper;
      const isRibbon = strand === 0;
      for (let ox = -1; ox <= 1; ox += 1) {
        for (let oz = -1; oz <= 1; oz += 1) {
          if (ox * ox + oz * oz > 2) continue;
          if (isRibbon) {
            const ri = clamp(Math.floor((py + 300) / 3) % pal.ribbonShades.length, 0, pal.ribbonShades.length - 1);
            put(sx + ox, py, sz + oz, pal.ribbonShades[ri], 'fabric');
          } else {
            const si = clamp(
              2 + (strand === 1 ? 2 : 0) + (Math.floor(Math.abs(py) / 2) % 3) + (oz > 0 ? 1 : 0),
              0,
              pal.strandShades.length - 1
            );
            put(sx + ox, py, sz + oz, pal.strandShades[si], 'silk');
          }
        }
      }
    }

    // Solid core to guarantee 26-connectivity across twist crossings
    put(px, py, backClear, pal.strandShades[1], 'silk');
    put(px, py, backClear - 1, pal.strandShades[2], 'silk');

    // Three antique brass cuff beads along the plait
    const onBead =
      (t > 0.24 && t < 0.285) ||
      (t > 0.56 && t < 0.605) ||
      (t > 0.83 && t < 0.885);
    if (onBead) {
      const br = 3.2 * taper + 0.8;
      for (let a = 0; a < 24; a += 1) {
        const phi = (a / 24) * Math.PI * 2;
        const bx = px + Math.cos(phi) * br;
        const bz = backClear + Math.sin(phi) * (br * 0.78);
        const bi = clamp(Math.round((Math.sin(phi) + 1) * 1.5), 0, pal.beadShades.length - 1);
        put(bx, py, bz, pal.beadShades[bi], 'brass');
      }
    }
  }

  // 6. Flared crimson silk tassel tip below the lowest brass bead
  const tipTopY = 159.0 - maxDrop;
  for (let ty = 0; ty <= 7; ty += 1) {
    const f = ty / 7;
    const tr = 1.4 + f * 1.8;
    const tzBase = -14.6 - 1.6 + 0.4;
    for (let ox = -Math.ceil(tr); ox <= Math.ceil(tr); ox += 1) {
      for (let oz = -Math.ceil(tr * 0.75); oz <= Math.ceil(tr * 0.75); oz += 1) {
        if ((ox / tr) ** 2 + (oz / Math.max(1, tr * 0.75)) ** 2 > 1.05) continue;
        const col = f > 0.65 ? pal.ribbonShades[2] : pal.ribbonShades[1];
        put(cx + ox, tipTopY - ty, tzBase + oz, col, 'fabric');
      }
    }
  }

  return [...store.values()];
}

function ixBand(v, step) {
  return Math.floor(v / step);
}
function iyBand(v, step) {
  return Math.floor(v / step);
}

function buildWearableObject(voxels) {
  const byBone = new Map();
  for (const v of voxels) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  const wearableParts = [];
  for (const bone of ['head', 'neck', 'chest']) {
    const list = byBone.get(bone);
    if (list && list.length > 0) {
      wearableParts.push({ bone, voxels: list });
    }
  }
  return {
    id: ITEM_ID,
    name: ITEM_ID,
    voxelSizeMeters: VOXEL_M,
    hostSlot: 'hair',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hair',
    layer: 1,
    occludesBodyRegions: [],
    wearableParts,
  };
}

function toCraftGrid(voxels, lodLevel) {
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
  const step = lodLevel >= 1 ? 2 : 1;
  const sx = Math.max(4, Math.ceil((maxX - minX + 1) / step) + 2);
  const sy = Math.max(4, Math.ceil((maxY - minY + 1) / step) + 2);
  const sz = Math.max(4, Math.ceil((maxZ - minZ + 1) / step) + 2);
  const grid = new VoxelCraftGrid(sx, sy, sz, {
    voxelSizeMeters: VOXEL_M * step,
    materialKeys: MAT_KEYS,
  });
  for (const v of voxels) {
    const lx = Math.floor((v.x - minX) / step) + 1;
    const ly = Math.floor((v.y - minY) / step) + 1;
    const lz = Math.floor((v.z - minZ) / step) + 1;
    const mIdx = MAT_KEYS.indexOf(v.material) + 1;
    if (mIdx >= 1) grid.set(lx, ly, lz, v.color, mIdx);
  }
  return grid;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const variant = HAIR_MODES.includes(opts.hairVariant) ? opts.hairVariant : 'hair.default';
  const lowProfile = variant !== 'hair.default';
  const pal = buildPlaitPalette(opts);
  const voxels = assembleBraidedPlaitVoxels(pal, lowProfile);
  const wearable = buildWearableObject(voxels);

  if (opts.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = opts.lodLevel >= 1 || opts.lod >= 1 ? 1 : 0;
  const grid = toCraftGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(ITEM_ID, grid, {
    lodLevel,
    id: ITEM_ID,
    entryId: ITEM_ID,
    slot: 'hair',
    hostSlot: 'hair',
    mountSlot: 'hair',
    mountSlots: ['hair'],
    layer: 1,
    hairVariant: variant,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: VOXEL_M },
  });

  return {
    ...handle,
    stats: {
      ...(handle.stats || {}),
      drawBatches: Math.max(1, Math.min(4, handle.stats?.drawCalls || MAT_KEYS.length)),
    },
    wearable,
    grid,
    materialKeys: MAT_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: VOXEL_M },
    meta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: VOXEL_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
