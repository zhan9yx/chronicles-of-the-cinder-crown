import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'drop_fish_fillet_raw';

const VS = 0.008;

export const lootMetadata = {
  taxonomyTags: [
    'fish',
    'aquatic',
    'edible',
  ],
  dropDimension: 'raw_culinary',
  tierHint: 'low',
  tierTintSupported: true,
  cookingCategory: 'raw_fish',
  forgingCategory: null,
  baseStackMax: 99,
  elementTintChannels: [
    'scale',
    'glaze',
  ],
};

const PALETTE_SKIN = [
  0x2c4252,
  0x3c586c,
  0x537388,
  0x7190a4,
  0x96b0bf,
  0xb9ccd6,
];

const PALETTE_FLESH = [
  0xc65b4d,
  0xd76b56,
  0xe47e65,
  0xee957c,
  0xf3ac95,
  0xf8d2c3,
  0xfcebe2,
];

const PALETTE_BELLY = [
  0xe9d8ce,
  0xf1e6de,
  0xf7f0eb,
  0xd9c2b8,
];

function mixColor(hexA, hexB, t) {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  const rA = (hexA >>> 16) & 255;
  const gA = (hexA >>> 8) & 255;
  const bA = hexA & 255;
  const rB = (hexB >>> 16) & 255;
  const gB = (hexB >>> 8) & 255;
  const bB = hexB & 255;
  const r = Math.round(rA + (rB - rA) * k);
  const g = Math.round(gA + (gB - gA) * k);
  const b = Math.round(bA + (bB - bA) * k);
  return ((r << 16) | (g << 8) | b) >>> 0;
}

function hashFillet(x, y, z) {
  let n = Math.imul(x * 73 + y * 151 + z * 283, 0x45d9f3b);
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
  n ^= n >>> 16;
  return (n >>> 0) / 4294967295;
}

function sculptFilletGrid() {
  const materialKeys = ['scale', 'glaze', 'plaster'];
  const dimX = 40;
  const dimY = 18;
  const dimZ = 28;
  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys,
  });

  // Tapered raw side fillet: wide head-end on -X, narrowing tail-end on +X
  // Slight S-curve across Z so the silhouette reads as a natural hand-cut slice.
  for (let x = 2; x <= 36; x++) {
    const u = (x - 2) / 34; // 0 = thick shoulder, 1 = thin tail tip
    const spineZ = 14 + Math.sin(u * Math.PI * 1.15 - 0.35) * 2.1;
    const halfWidth = 3.2 + 7.2 * Math.sin(Math.pow(1 - u, 0.72) * Math.PI * 0.56);
    const maxThick = Math.max(2, Math.round(1.8 + 8.6 * Math.sin(Math.pow(1 - u * 0.88, 0.85) * Math.PI * 0.58)));

    for (let z = 0; z < dimZ; z++) {
      const dz = z - spineZ;
      // Straighter dorsal skin edge (-Z), softly bowed belly edge (+Z)
      const dorsalEdge = -halfWidth * 0.92;
      const bellyEdge = halfWidth * (1.02 - u * 0.14);
      if (dz < dorsalEdge || dz > bellyEdge) continue;

      const v = (dz - dorsalEdge) / Math.max(1e-4, bellyEdge - dorsalEdge); // 0 = skin rim, 1 = belly rim
      // Thickness arches nicely over the middle-dorsal flank and tapers thin at belly flap
      const arch = Math.sin(Math.pow(v, 0.65) * Math.PI);
      const dorsalBoost = v < 0.35 ? 1.0 + (0.35 - v) * 0.45 : 1.0 - (v - 0.35) * 0.35;
      const localH = Math.max(1, Math.round(maxThick * arch * dorsalBoost));

      // Subtle natural bevel on the cut edges
      const edgeLip = v > 0.86 || u > 0.92 ? -1 : 0;
      const topY = Math.max(0, Math.min(dimY - 1, localH + edgeLip));

      for (let y = 0; y <= topY; y++) {
        const yNorm = topY > 0 ? y / topY : 1;
        const hNoise = hashFillet(x, y, z);

        // Skin layer rests on the bottom (y === 0) and creeps slightly up the dorsal curve
        const isSkinSide = (y === 0) || (v < 0.14 && y <= Math.max(1, Math.floor(topY * 0.55)));
        const isBellyTrim = !isSkinSide && v > 0.82 && yNorm < 0.72;

        if (isSkinSide) {
          // Metallic silver-slate fish skin with staggered diamond scale mottling
          const scaleWave = Math.sin(x * 1.45 + (z & 1) * 1.57) * 0.5 + 0.5;
          const dorsalDark = 1 - Math.min(1, v * 2.2);
          let skinCol = mixColor(PALETTE_SKIN[4], PALETTE_SKIN[1], dorsalDark * 0.7 + (1 - scaleWave) * 0.25);
          if (hNoise > 0.78 && v > 0.08) skinCol = PALETTE_SKIN[5];
          else if (hNoise < 0.22 && v < 0.12) skinCol = PALETTE_SKIN[0];
          grid.set(x, y, z, skinCol, 'scale');
        } else if (isBellyTrim) {
          const bIdx = Math.min(PALETTE_BELLY.length - 1, Math.floor((v - 0.82) * 18 + hNoise * 1.2));
          const bCol = mixColor(PALETTE_BELLY[bIdx], PALETTE_FLESH[5], 0.35 - yNorm * 0.2);
          grid.set(x, y, z, bCol, 'plaster');
        } else {
          // Chevron myotome muscle flake bands sweeping diagonally across the fillet
          const chevron = Math.sin((u * 15.5) - Math.abs(v - 0.42) * 6.8 + y * 0.18);
          const fatStripe = Math.pow(Math.max(0, chevron), 4.0);
          const depthRich = (1 - yNorm) * 0.35 + (1 - Math.abs(v - 0.4) * 1.2) * 0.25;
          let fleshCol = mixColor(PALETTE_FLESH[2], PALETTE_FLESH[0], Math.max(0, Math.min(1, depthRich)));
          // Blend glossy white collagen/fat striations between salmon flakes
          if (fatStripe > 0.55) {
            fleshCol = mixColor(fleshCol, PALETTE_FLESH[6], Math.min(1, (fatStripe - 0.45) * 1.65));
          } else if (chevron < -0.5) {
            fleshCol = mixColor(fleshCol, PALETTE_FLESH[4], 0.28);
          }
          // Subtle lateral bloodline strip running gently down the center-dorsal side
          const bloodline = Math.abs(v - 0.32) < 0.075 && yNorm > 0.35;
          if (bloodline) {
            fleshCol = mixColor(fleshCol, 0x8f342d, 0.55 + hNoise * 0.15);
          }
          // Micro sheen jitter for authentic raw flake sparkle
          if (y === topY && hNoise > 0.72) {
            fleshCol = mixColor(fleshCol, 0xfff5f0, 0.22);
          }
          const mat = fatStripe > 0.72 && y === topY ? 'plaster' : 'glaze';
          grid.set(x, y, z, fleshCol, mat);
        }
      }
    }
  }

  return { grid, materialKeys };
}

export function build(ctx = {}) {
  const lodLevel = ctx.lodLevel ?? 0;
  const { grid, materialKeys } = sculptFilletGrid();
  const activeGrid = lodLevel >= 1 ? grid.downsample(lodLevel >= 2 ? 4 : 2) : grid;
  activeGrid.voxelSize = activeGrid.voxelSizeMeters;
  activeGrid.originY = 0;

  const handle = buildCraftAssetHandle(entryId, activeGrid, {
    lodLevel: 0,
    materialKeys,
    pivotOrigin: 'feet_bottom_center',
  });

  return {
    ...handle,
    grid: activeGrid,
    materialKeys,
    lootMetadata,
    meta: {
      ...handle.meta,
      materialKeys,
      lootMetadata,
    },
  };
}

export const buildVisual = build;

export const entry = {
  id: entryId,
  name: 'Raw Fish Fillet',
  packId: 'pack_universal_creature_loot_drops',
  category: 'relic',
  subcategory: 'universal_creature_loot_drop',
  voxelSizeMeters: VS,
  buildVisual: build,
  build,
  lootMetadata,
};

export const entries = [entry];

export default build;
