import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'drop_pelt_thick_fur_roll';
const VS = 0.01;
const MATERIAL_KEYS = ['fur', 'fabric', 'timber'];

export const lootMetadata = {
  taxonomyTags: [
    'beast',
    'mammal',
    'wolf',
    'bear',
    'cold',
  ],
  dropDimension: 'hide_pelt_scale',
  tierHint: 'mid',
  tierTintSupported: true,
  cookingCategory: null,
  forgingCategory: 'thick_pelt',
  baseStackMax: 50,
  elementTintChannels: [
    'fur',
    'fabric',
  ],
};

const FUR_COLORS = [
  0x4f4944,
  0x605952,
  0x736b63,
  0x887f76,
  0x9d948a,
  0xb4aba1,
  0xc8c0b6,
  0xdad3c9,
];

const LEATHER_COLORS = [
  0x4a2f1f,
  0x5c3a26,
  0x6f472e,
  0x825438,
  0x956343,
];

const WOOD_COLORS = [
  0x6e4a2b,
  0x855a36,
  0x9b6b42,
  0xb07c4f,
];

function furNoise(x, y, z) {
  let n = Math.imul(x + 17, 73856093) ^ Math.imul(y + 31, 19349663) ^ Math.imul(z + 43, 83492791);
  n = Math.imul(n ^ (n >>> 15), 2246822519);
  return ((n ^ (n >>> 13)) >>> 0) / 4294967296;
}

function furShade(x, y, z, radial, isTip) {
  const streak = Math.sin(x * 0.55 + Math.cos(z * 0.35) * 1.4) * 0.16;
  const heightLift = y / 22 * 0.24;
  const jitter = (furNoise(x, y, z) - 0.5) * 0.22;
  const tipBoost = isTip ? 0.22 : 0.0;
  const u = Math.max(0, Math.min(1, 0.36 + streak + heightLift + jitter + tipBoost + (radial - 0.7) * 0.18));
  return FUR_COLORS[Math.min(FUR_COLORS.length - 1, Math.floor(u * FUR_COLORS.length))];
}

function leatherShade(x, y, z, bias = 0) {
  const u = Math.max(0, Math.min(1, 0.45 + bias + (furNoise(x * 2, y, z * 2) - 0.5) * 0.36));
  return LEATHER_COLORS[Math.min(LEATHER_COLORS.length - 1, Math.floor(u * LEATHER_COLORS.length))];
}

function woodShade(x, y, z) {
  const grain = Math.sin(y * 1.4 + z * 0.7) * 0.2 + (furNoise(x, y, z) - 0.5) * 0.2;
  const u = Math.max(0, Math.min(1, 0.5 + grain));
  return WOOD_COLORS[Math.min(WOOD_COLORS.length - 1, Math.floor(u * WOOD_COLORS.length))];
}

function sculptThickFurRoll() {
  const W = 36;
  const H = 22;
  const D = 26;
  const grid = new VoxelCraftGrid(W, H, D, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  const midX = 17.5;
  const midY = 10.2;
  const midZ = 12.6;

  // Plush winter fur roll core along X axis
  for (let x = 2; x <= 33; x += 1) {
    const endDist = Math.min(x - 2, 33 - x);
    const beltDist = Math.abs(x - midX);
    const squeeze = beltDist < 3.6 ? (1 - beltDist / 3.6) * 0.95 : 0;

    for (let y = 0; y < H; y += 1) {
      for (let z = 0; z < D; z += 1) {
        const dy = y - midY;
        const dz = z - midZ;
        const ang = Math.atan2(dy, dz);

        // Directional tufted fleece waves running around the circumference
        const tuftWave = Math.sin(ang * 7 + x * 0.45) * 0.55 + Math.cos(ang * 13 - x * 0.3) * 0.3;
        const rxY = 9.4 - squeeze + tuftWave * (beltDist < 3.0 ? 0.2 : 0.95);
        const rxZ = 11.1 - squeeze + tuftWave * (beltDist < 3.0 ? 0.2 : 0.95);

        const norm = Math.hypot(dy / rxY, dz / rxZ);
        if (norm > 1.0) continue;

        // Open end cross-section reveals rolled leather backing strip + plush fleece layers
        if (endDist <= 2) {
          if (norm < 0.22) continue;
          const phi = (ang + Math.PI) / (Math.PI * 2);
          const coil = (norm * 2.4 + phi) % 1;
          if (endDist === 0 && coil > 0.72 && norm < 0.88) continue;

          if (coil < 0.34) {
            grid.set(x, y, z, leatherShade(x, y, z, -0.05), 'fabric');
          } else {
            const overhang = norm > 0.76 && endDist <= 1;
            grid.set(x, y, z, furShade(x, y, z, norm, overhang), 'fur');
          }
          continue;
        }

        if (norm < 0.22) continue;
        // Inner backing layer vs plush outer fleece
        if (norm < 0.74) {
          grid.set(x, y, z, leatherShade(x, y, z, -0.18), 'fabric');
        } else {
          const isTip = norm > 0.9;
          grid.set(x, y, z, furShade(x, y, z, norm, isTip), 'fur');
        }
      }
    }
  }

  // Billowing directional fleece overhang tufts spilling out both ends
  for (const endSide of [-1, 1]) {
    const baseX = endSide < 0 ? 2 : 33;
    for (let k = 0; k < 18; k += 1) {
      const ang = (k / 18) * Math.PI * 2;
      const tuftLen = (k % 3 === 0) ? 2 : 1;
      const radY = 7.4 + (k % 2) * 1.4;
      const radZ = 8.9 + (k % 2) * 1.5;
      for (let step = 1; step <= tuftLen; step += 1) {
        const tx = baseX + endSide * step;
        if (tx < 0 || tx >= W) continue;
        const ty = Math.round(midY + Math.sin(ang) * radY + (step - 1) * 0.4);
        const tz = Math.round(midZ + Math.cos(ang) * radZ);
        if (ty >= 1 && ty < H - 1 && tz >= 0 && tz < D) {
          grid.set(tx, ty, tz, furShade(tx, ty, tz, 0.96, true), 'fur');
          if (step === 1 && ty + 1 < H) {
            grid.set(tx, ty + 1, tz, furShade(tx, ty + 1, tz, 0.9, false), 'fur');
          }
        }
      }
    }
  }

  // Tucked leather backing strip visible along the lower-front edge of the roll
  for (let x = 4; x <= 31; x += 1) {
    const drop = Math.round(Math.sin(x * 0.32) * 0.8);
    for (let y = 3 + drop; y <= 6 + drop; y += 1) {
      const dy = y - midY;
      const t = Math.max(0.05, 1 - (dy / 10.2) ** 2);
      const zFace = Math.min(D - 1, Math.round(midZ + Math.sqrt(t) * 10.8) + 1);
      grid.set(x, y, zFace, leatherShade(x, y, zFace, 0.16), 'fabric');
      grid.set(x, y, zFace - 1, leatherShade(x, y, zFace - 1, -0.04), 'fabric');
    }
  }

  // Wide center leather cinch belt around x = 15..20
  for (let x = 15; x <= 20; x += 1) {
    const isBorder = x === 15 || x === 20;
    for (let i = 0; i < 120; i += 1) {
      const ang = (i / 120) * Math.PI * 2;
      const y = Math.max(0, Math.min(H - 1, Math.round(midY + Math.sin(ang) * 9.0)));
      const z = Math.max(0, Math.min(D - 1, Math.round(midZ + Math.cos(ang) * 10.7)));
      grid.set(x, y, z, leatherShade(x, y, z, isBorder ? -0.18 : 0.1), 'fabric');
      const yi = Math.max(0, Math.min(H - 1, Math.round(midY + Math.sin(ang) * 8.1)));
      const zi = Math.max(0, Math.min(D - 1, Math.round(midZ + Math.cos(ang) * 9.8)));
      grid.set(x, yi, zi, leatherShade(x, yi, zi, -0.12), 'fabric');
    }
  }

  // Carved wooden toggle clasp sitting prominently on the upper-front belt face
  const toggleY = 17;
  const toggleZ = 21;
  for (let dx = -4; dx <= 4; dx += 1) {
    const tx = Math.round(midX) + dx;
    const isEndFlare = Math.abs(dx) >= 3;
    const isNotch = Math.abs(dx) <= 1;
    const thick = isEndFlare ? 1 : 0;
    for (let dy = -thick; dy <= thick; dy += 1) {
      for (let dz = -thick; dz <= thick; dz += 1) {
        if (isNotch && dz < 0 && dy > 0) continue;
        const wy = Math.min(H - 1, toggleY + dy);
        const wz = Math.min(D - 1, toggleZ + dz);
        grid.set(tx, wy, wz, woodShade(tx, wy, wz), 'timber');
      }
    }
  }
  // Leather retaining loop hooking over the center groove of the wooden toggle
  for (let dy = -1; dy <= 1; dy += 1) {
    grid.set(17, Math.min(H - 1, toggleY + dy), Math.min(D - 1, toggleZ + 1), leatherShade(17, dy, 1, 0.22), 'fabric');
    grid.set(18, Math.min(H - 1, toggleY + dy), Math.min(D - 1, toggleZ + 1), leatherShade(18, dy, 1, 0.14), 'fabric');
  }
  grid.set(17, Math.min(H - 1, toggleY + 1), toggleZ, leatherShade(17, 1, 0, 0.18), 'fabric');
  grid.set(18, Math.min(H - 1, toggleY + 1), toggleZ, leatherShade(18, 1, 0, 0.18), 'fabric');

  // Seat bottom firmly at y = 0 across the main bearing patch
  for (let x = 5; x <= 30; x += 1) {
    for (let z = 8; z <= 17; z += 1) {
      if (grid.isSolid(x, 1, z) && !grid.isSolid(x, 0, z)) {
        const isBelt = x >= 15 && x <= 20;
        grid.set(x, 0, z, isBelt ? 0x4a2f1f : 0x4f4944, isBelt ? 'fabric' : 'fur');
      }
    }
  }

  grid.pruneFloatingVoxels();
  return grid;
}

export function build(ctx = {}) {
  const lodLevel = Number(ctx.lodLevel) || 0;
  const grid = sculptThickFurRoll();
  const activeGrid = lodLevel >= 1 ? grid.downsample(2) : grid;
  activeGrid.voxelSize = activeGrid.voxelSizeMeters;
  activeGrid.originX = 0;
  activeGrid.originY = 0;
  activeGrid.originZ = 0;

  const handle = buildCraftAssetHandle(entryId, activeGrid, {
    materialKeys: MATERIAL_KEYS,
  });

  return {
    ...handle,
    grid: activeGrid,
    materialKeys: MATERIAL_KEYS,
    lootMetadata,
    meta: {
      ...handle.meta,
      materialKeys: MATERIAL_KEYS,
      lootMetadata,
    },
  };
}

export const buildVisual = build;

export const entry = {
  id: entryId,
  name: 'Thick Fur Pelt Roll',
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
