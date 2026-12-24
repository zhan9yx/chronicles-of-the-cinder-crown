/**
 * @file src/content/packs/wardrobe/wave9c_v2/c7_cloth_hair_shoulder_twin_braids.js
 * Hero Wearable v3 Hair: Forward-Draping Shoulder Twin Braids.
 * Sculpted cranial dome with side-swept temple volume, twin helical 3-strand
 * braids draping forward over the collarbones, teal silk wraps, and brass beads.
 * Zero three imports. Zero U+00B7. Zero emoji. Zero top-level build().
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  hexNumberToString,
  scaleLinearHex,
} from '../../../../avatar/HumanoidBodyCage.js';

const ITEM_ID = 'c7_cloth_hair_shoulder_twin_braids';
const VOXEL_M = 0.01;
const MAT_LIST = Object.freeze(['silk', 'fabric', 'brass']);
const HAIR_MODES = Object.freeze(['hair.default', 'hair.under_hat', 'hair.under_helmet']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ITEM_ID,
  entryId: ITEM_ID,
  name: ITEM_ID,
  label: 'Shoulder Forward Twin Braids',
  labelZh: '肩前双股麻花辫',
  hostSlot: 'hair',
  slot: 'hair',
  mountSlot: 'hair',
  mountSlots: Object.freeze(['hair']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: 1,
  layerToken: 'L1',
  voxelSizeMeters: VOXEL_M,
  materialId: 'silk',
  occludesBodyRegions: Object.freeze([]),
  requiredBones: Object.freeze(['head']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  hairCoexistence: Object.freeze({
    supportedVariants: HAIR_MODES,
    neverCulls: Object.freeze(['HEAD']),
  }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function mixRgb(a, b, t) {
  const f = Math.max(0, Math.min(1, t));
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  const r = Math.round(ar + (br - ar) * f);
  const g = Math.round(ag + (bg - ag) * f);
  const bl = Math.round(ab + (bb - ab) * f);
  return (r << 16) | (g << 8) | bl;
}

function buildChestnutPalette(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const baseHex = normalizeHexNumber(src.primary, 0x85522f);
  const lightHex = normalizeHexNumber(src.secondary, 0xc98f54);
  const wrapHex = normalizeHexNumber(src.accent, 0x2f706b);
  const beadHex = normalizeHexNumber(src.metal, 0xdcb860);

  const strandRamp = [
    scaleLinearHex(baseHex, 0.42),
    scaleLinearHex(baseHex, 0.54),
    scaleLinearHex(baseHex, 0.68),
    scaleLinearHex(baseHex, 0.82),
    baseHex,
    mixRgb(baseHex, lightHex, 0.22),
    mixRgb(baseHex, lightHex, 0.45),
    mixRgb(baseHex, lightHex, 0.68),
    mixRgb(baseHex, lightHex, 0.86),
    lightHex,
  ];
  const wrapRamp = [
    scaleLinearHex(wrapHex, 0.65),
    wrapHex,
    mixRgb(wrapHex, 0x6ec2b8, 0.45),
  ];
  const beadRamp = [
    scaleLinearHex(beadHex, 0.72),
    beadHex,
    mixRgb(beadHex, 0xf7e3a4, 0.55),
  ];

  return {
    primary: hexNumberToString(baseHex),
    secondary: hexNumberToString(lightHex),
    accent: hexNumberToString(wrapHex),
    metal: hexNumberToString(beadHex),
    strandRamp,
    wrapRamp,
    beadRamp,
  };
}

function classifyTwinBraidBone() {
  return { bone: 'head', region: 'HEAD' };
}

function generateTwinBraidVoxels(opts) {
  const pal = buildChestnutPalette(opts);
  const variant = HAIR_MODES.includes(opts?.hairVariant) ? opts.hairVariant : 'hair.default';
  const lowProfile = variant !== 'hair.default';
  const voxMap = new Map();

  const putVox = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 134 || iy > 192) return;
    // Keep feline ears completely clear (ear.L: x[-14,-2], ear.R: x[1,13], y[173,188], z[-5,2])
    if (iy >= 173 && iz >= -5 && iz <= 2 && ((ix >= -14 && ix <= -2) || (ix >= 1 && ix <= 13))) return;
    const { bone, region } = classifyTwinBraidBone(iy);
    voxMap.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  // Block-shaded color selector using 2-4cm bands so shading stays crisp and painterly
  const pickStrandColor = (x, y, z, bias = 0) => {
    const bx = Math.floor(x / 2);
    const by = Math.floor(y / 3);
    const bz = Math.floor(z / 2);
    const crownLift = (y - 160) / 26;
    const wave = Math.sin(bx * 0.9 + bz * 0.7) * 0.14 + Math.cos(by * 0.8 + bx * 0.5) * 0.1;
    const t = Math.max(0, Math.min(0.999, 0.34 + crownLift * 0.38 + wave + bias));
    return pal.strandRamp[Math.floor(t * pal.strandRamp.length)];
  };

  // 1) Sculpted cranial hair dome hugging outside HeroBody head (cx=-0.5, cy=171, cz=-1.0)
  const hcx = -0.5;
  const hcy = 171.0;
  const hcz = -1.0;
  const maxY = lowProfile ? 185 : 187;
  for (let y = 160; y <= maxY; y += 1) {
    for (let z = -18; z <= 11; z += 1) {
      for (let x = -15; x <= 14; x += 1) {
        const dx = x - hcx;
        const dy = y - hcy;
        const dz = z - hcz;
        const rInner = (dx / 11.4) ** 2 + (dy / 13.6) ** 2 + (dz / 13.8) ** 2;
        if (rInner < 1.0) continue;
        // Extra safety clearance around HeroBody crown corners, forehead, and occiput
        if (y >= 175 && y <= 181 && (dx / 12.1) ** 2 + (dy / 14.1) ** 2 + (dz / 14.1) ** 2 < 1.0) continue;
        if (y >= 175 && y <= 181 && z >= 10 && Math.abs(dx) <= 8.0) continue;
        if (z === -13 && y >= 165 && y <= 178 && Math.abs(dx) <= 9.5) continue;
        const crownRx = 14.2 + (dy > 2 ? 0.6 : 0.2);
        const crownRy = lowProfile ? 14.8 : 16.2;
        const crownRz = 16.2;
        if ((dx / crownRx) ** 2 + (dy / crownRy) ** 2 + (dz / crownRz) ** 2 > 1.0) continue;
        // Open face window: leave forehead hairline curving above brows (y=170..171, z=7..9)
        const hairlineY = 173.8 + 0.045 * dx * dx - (dx < 0 ? 0.5 : 0);
        if (dz > 3.2 && y < hairlineY) continue;
        // Keep side ears/cheeks carved slightly behind front plane unless part of swept side locks
        if (dz > 1.5 && dz <= 3.2 && y < 166 && Math.abs(dx) < 11.5) continue;

        const partCrease = Math.abs(dx + 1.5) < 1.1 && y > 180 && dz > -8;
        const bias = partCrease ? -0.28 : (dy > 8 ? 0.16 : dy < -4 ? -0.18 : 0);
        putVox(x, y, z, pickStrandColor(x, y, z, bias), 'silk');
      }
    }
  }

  // 2) Swept upper-temple side puffs framing the head without obstructing the face
  for (const side of [-1, 1]) {
    for (let s = 0; s <= 18; s += 1) {
      const u = s / 18;
      const sx = hcx + side * (10.8 + Math.sin(u * Math.PI) * 3.0);
      const sy = 176.5 - u * 16.5;
      const sz = -2.5 + Math.cos(u * Math.PI) * 3.2;
      for (let ox = -2; ox <= 2; ox += 1) {
        for (let oy = -1; oy <= 1; oy += 1) {
          for (let oz = -2; oz <= 2; oz += 1) {
            if (ox * ox + oy * oy * 1.4 + oz * oz <= 4.4) {
              const px = Math.round(sx + ox);
              const py = Math.round(sy + oy);
              const pz = Math.round(sz + oz);
              if (pz > 4 && py < 173) continue;
              const dHead = ((px - hcx) / 11.6) ** 2 + ((py - hcy) / 13.7) ** 2 + ((pz - hcz) / 13.8) ** 2;
              if (dHead < 1.0) continue;
              putVox(px, py, pz, pickStrandColor(px, py, pz, 0.06), 'silk');
            }
          }
        }
      }
    }
  }

  // 3) Twin forward-draping braided tails sweeping past the neck over front shoulders/chest
  for (const side of [-1, 1]) {
    const steps = 64;
    for (let k = 0; k <= steps; k += 1) {
      const u = k / steps;
      // Anchor right into temple hair at u=0, sweep outward past neck, forward over chest
      const bx = hcx + side * (12.8 + Math.sin(u * Math.PI * 0.72) * 2.8 - u * 1.8);
      const by = 163.0 - u * 29.0;
      const bz = -2.5 + Math.pow(u, 0.48) * 18.0;

      const taper = u > 0.80 ? Math.max(0.42, 1.0 - (u - 0.80) * 2.4) : 1.0;
      const isWrap = u >= 0.73 && u <= 0.81;
      const isBead = u >= 0.755 && u <= 0.785;

      // Helical 3-strand braid lobes for unmistakable plaited silhouette
      for (let lobe = 0; lobe < 3; lobe += 1) {
        const theta = u * Math.PI * 13.0 + (lobe * Math.PI * 2) / 3;
        const offR = (isWrap ? 1.05 : 1.55) * taper;
        const lx = bx + Math.cos(theta) * offR;
        const lz = bz + Math.sin(theta) * (offR * 0.92);
        const lobeRad = isWrap ? 1.65 : 1.55 * taper + (u < 0.12 ? 0.5 : 0);

        for (let ox = -2; ox <= 2; ox += 1) {
          for (let oz = -2; oz <= 2; oz += 1) {
            if (ox * ox + oz * oz <= lobeRad * lobeRad) {
              const px = Math.round(lx + ox);
              const py = Math.round(by);
              const pz = Math.round(lz + oz);
              // Keep clear of neck/chest/shoulders
              if (py >= 145 && py <= 157 && Math.abs(px + 0.5) <= 6.5 && pz >= -7 && pz <= 3) continue;
              if (py <= 145 && pz <= 10.5 && Math.abs(px + 0.5) <= 19.5) continue;
              if (isWrap) {
                const bandMat = isBead ? 'brass' : 'fabric';
                const cList = isBead ? pal.beadRamp : pal.wrapRamp;
                const cIdx = (Math.floor((px + pz) / 2) & 1) ? 2 : 1;
                putVox(px, py, pz, cList[cIdx], bandMat);
              } else {
                const bBias = lobe === 0 ? 0.18 : lobe === 1 ? -0.02 : -0.18;
                putVox(px, py, pz, pickStrandColor(px, py, pz, bBias), 'silk');
              }
            }
          }
        }
      }

      // Solid spine core inside each braid to guarantee components26 === 1
      if (!isWrap) {
        putVox(bx, by, bz, pickStrandColor(bx, by, bz, -0.22), 'silk');
      } else {
        const ringR = 2.65;
        for (let a = 0; a < 16; a += 1) {
          const ang = (a / 16) * Math.PI * 2;
          const rx = Math.round(bx + Math.cos(ang) * ringR);
          const rz = Math.round(bz + Math.sin(ang) * ringR);
          const mat = isBead ? 'brass' : 'fabric';
          const col = isBead ? pal.beadRamp[a % 3 === 0 ? 2 : 1] : pal.wrapRamp[a % 3 === 0 ? 0 : 1];
          putVox(rx, by, rz, col, mat);
        }
      }
    }
  }

  return { voxels: [...voxMap.values()], palette: pal, variant };
}

function packWearable(voxels) {
  const byBone = new Map();
  for (const v of voxels) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  const wearableParts = [];
  for (const [bone, list] of byBone.entries()) {
    wearableParts.push({ bone, voxels: list });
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

function buildGridFromVoxels(voxels, lodLevel) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const pad = 2;
  const step = lodLevel >= 1 ? 2 : 1;
  const w = Math.ceil((maxX - minX + 1) / step) + pad * 2;
  const h = Math.ceil((maxY - minY + 1) / step) + pad * 2;
  const d = Math.ceil((maxZ - minZ + 1) / step) + pad * 2;
  const grid = new VoxelCraftGrid(w, h, d, {
    voxelSizeMeters: VOXEL_M * step,
    materialKeys: MAT_LIST,
  });
  for (const v of voxels) {
    const gx = Math.floor((v.x - minX) / step) + pad;
    const gy = Math.floor((v.y - minY) / step) + pad;
    const gz = Math.floor((v.z - minZ) / step) + pad;
    grid.set(gx, gy, gz, v.color, v.material);
  }
  return grid;
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { voxels, palette, variant } = generateTwinBraidVoxels(opts);
  const wearable = packWearable(voxels);
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = opts.lodLevel >= 1 || opts.lod === 1 ? 1 : 0;
  const grid = buildGridFromVoxels(voxels, lodLevel);
  const handle = buildCraftAssetHandle(ITEM_ID, grid, {
    lodLevel: 0,
    id: ITEM_ID,
    entryId: ITEM_ID,
    slot: 'hair',
    hostSlot: 'hair',
    mountSlots: ['hair'],
    layer: 1,
    materialId: 'silk',
    hairVariant: variant,
    garmentMeta: { ...ASSET_ENTRY, hairVariant: variant },
  });

  const meta = { ...ASSET_ENTRY, hairVariant: variant };
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats.drawCalls },
    wearable,
    grid,
    materialKeys: MAT_LIST,
    dyePalette: {
      primary: palette.primary,
      secondary: palette.secondary,
      accent: palette.accent,
      metal: palette.metal,
    },
    garmentMeta: meta,
    meta,
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
