import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'drop_poultry_whole_bird_raw';
export const VS = 0.01;

export const lootMetadata = {
  taxonomyTags: ['avian', 'bird', 'poultry', 'edible'],
  dropDimension: 'raw_culinary',
  tierHint: 'mid_high',
  tierTintSupported: true,
  cookingCategory: 'prime_poultry',
  forgingCategory: null,
  baseStackMax: 50,
  elementTintChannels: [],
};

const MATERIAL_SET = ['plaster', 'endgrain', 'fabric'];

const FOWL_SKIN = [0xf4d3b8, 0xecc4a5, 0xe2b393, 0xd9a484, 0xf8e1cc];
const SKIN_PORE = [0xd1987b, 0xc7896e];
const CAVITY_FLESH = [0x8b3538, 0x732629, 0xa84c4d];
const KNUCKLE_BONE = [0xf1eadc, 0xe0d5bf, 0xc9b89c];
const LINEN_TWINE = [0xa88a5e, 0x8e7047, 0xc2a476];

function fowlRng(x, y, z) {
  let s = Math.imul(x + 19, 374761393) ^ Math.imul(y + 7, 668265263) ^ Math.imul(z + 41, 1274126177);
  s = Math.imul(s ^ (s >>> 15), 2246822519) >>> 0;
  return (s & 0x7ff) / 2048;
}

function paintSkin(x, y, z, keelBoost = 0) {
  const r = fowlRng(x, y, z);
  const pore = ((x % 3 === 0) && (z % 3 === 0)) && r > 0.62;
  if (pore) return SKIN_PORE[r > 0.8 ? 1 : 0];
  if (keelBoost > 0.5 && r > 0.35) return FOWL_SKIN[4];
  if (y <= 3) return FOWL_SKIN[3];
  return FOWL_SKIN[Math.floor(r * 3)];
}

function assembleTrussedFowl() {
  const dx = 34;
  const dy = 21;
  const dz = 28;
  const g = new VoxelCraftGrid(dx, dy, dz, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_SET,
  });

  // Main plump torso lying on its back, broad rump at -X, narrower neck opening at +X
  const bodyZ = 13.5;
  for (let x = 6; x <= 29; x += 1) {
    const t = (x - 6) / 23; // 0 = rump, 1 = neck
    const girthFactor = 0.72 + 0.42 * Math.sin(t * Math.PI * 0.92 + 0.25);
    const ry = 6.8 * girthFactor;
    const rz = 8.4 * girthFactor;
    const cy = 6.8 + (t > 0.5 ? (t - 0.5) * 1.2 : 0);

    for (let z = 3; z <= 24; z += 1) {
      for (let y = 0; y <= 16; y += 1) {
        const uz = (z - bodyZ) / rz;
        const uy = (y - cy) / ry;
        const flatBack = y < 2 ? 0.72 : 1.0;
        const dist2 = uz * uz + uy * uy * flatBack;
        if (dist2 > 1.0) continue;

        const keelFactor = Math.exp(-uz * uz * 9.0) * (uy > 0.25 ? 1.0 : 0.0);
        const insideHollow = x >= 26 && uz * uz + (uy - 0.1) * (uy - 0.1) < 0.36;
        if (insideHollow) {
          g.set(x, y, z, CAVITY_FLESH[Math.floor(fowlRng(x, y, z) * CAVITY_FLESH.length)], 'fabric');
          continue;
        }
        g.set(x, y, z, paintSkin(x, y, z, keelFactor), 'plaster');
      }
    }
  }

  // Sculpt extra plump raised breast keel dome so top silhouette is unmistakable
  g.ellipsoid(18.5, 12.6, bodyZ, 7.6, 3.8, 4.8, (x, y, z) => paintSkin(x, y, z, 0.8), 'plaster');
  for (let x = 12; x <= 25; x += 1) {
    const ky = Math.round(16.1 - Math.abs(x - 18.5) * 0.2);
    g.set(x, ky, 13, FOWL_SKIN[4], 'plaster');
    g.set(x, ky, 14, FOWL_SKIN[4], 'plaster');
  }

  // Tucked left and right folded wings standing proud on the flanks
  for (const side of [-1, 1]) {
    const wingPath = [
      { x: 24.5, y: 10.6, z: bodyZ + side * 7.8, rx: 2.8, ry: 2.4, rz: 2.2 },
      { x: 18.5, y: 9.2, z: bodyZ + side * 10.6, rx: 3.3, ry: 2.8, rz: 2.4 },
      { x: 12.8, y: 7.8, z: bodyZ + side * 9.8, rx: 2.2, ry: 2.0, rz: 1.9 },
    ];
    g.sculptTaperedSpine(wingPath, {
      matKey: 'plaster',
      stepsPerSeg: 10,
      colorFn: (x, y, z) => paintSkin(x, y, z, 0.25),
    });
  }

  // Prominent crossed raw drumsticks extending cleanly out the rear (-X), tied in twine
  for (const side of [-1, 1]) {
    const legCurve = [
      { x: 13.5, y: 9.6, z: bodyZ + side * 7.0, rx: 3.8, ry: 3.7, rz: 3.4 },
      { x: 8.6, y: 11.4, z: bodyZ + side * 4.6, rx: 3.1, ry: 3.0, rz: 2.7 },
      { x: 4.4, y: 12.8, z: bodyZ + side * 1.4, rx: 1.5, ry: 1.5, rz: 1.5 },
      { x: 1.6, y: 13.6, z: bodyZ - side * 2.4, rx: 1.25, ry: 1.25, rz: 1.25 },
    ];
    g.sculptTaperedSpine(legCurve, {
      matKey: 'plaster',
      stepsPerSeg: 10,
      colorFn: (x, y, z, t) => {
        if (t > 0.72) {
          return KNUCKLE_BONE[Math.floor(fowlRng(x, y, z) * KNUCKLE_BONE.length)];
        }
        return paintSkin(x, y, z, 0.15);
      },
    });
    // Prominent bone knuckle bulb at each crossed ankle tip
    g.ellipsoid(1.5, 13.8, bodyZ - side * 2.6, 1.6, 1.5, 1.5, (x, y, z) => (
      fowlRng(x, y, z) > 0.45 ? KNUCKLE_BONE[0] : KNUCKLE_BONE[1]
    ), 'endgrain');
  }

  // High-contrast linen trussing twine binding the crossed ankles
  for (let a = 0; a < 360; a += 8) {
    const rad = (a * Math.PI) / 180;
    const ty = Math.round(12.8 + Math.sin(rad) * 2.3);
    const tz = Math.round(bodyZ + Math.cos(rad) * 2.5);
    g.set(4, ty, tz, LINEN_TWINE[a % 16 === 0 ? 0 : 1], 'fabric');
    g.set(5, ty, tz, LINEN_TWINE[2], 'fabric');
  }
  // Visible twine trussing belt wrapping over the tucked wings and across the breast keel
  for (let x = 5; x <= 20; x += 1) {
    const zL = Math.round(bodyZ - 10.6 + Math.sin((x - 5) * 0.16) * 0.8);
    const zR = Math.round(bodyZ + 10.6 - Math.sin((x - 5) * 0.16) * 0.8);
    const yW = Math.round(9.4 + (20 - x) * 0.18);
    g.set(x, yW, zL, LINEN_TWINE[x % 3], 'fabric');
    g.set(x, yW, zR, LINEN_TWINE[(x + 1) % 3], 'fabric');
  }
  // Cross-breast twine tie connecting left/right wing wraps over the plump keel
  for (let z = 3; z <= 24; z += 1) {
    const dzRatio = (z - bodyZ) / 10.5;
    const archY = Math.round(16.6 - dzRatio * dzRatio * 6.8);
    g.set(17, archY, z, LINEN_TWINE[z % 2 === 0 ? 0 : 1], 'fabric');
    g.set(18, archY, z, LINEN_TWINE[2], 'fabric');
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(ctx = {}) {
  const full = assembleTrussedFowl();
  const activeGrid = Number(ctx.lodLevel) >= 1 ? full.downsample(2) : full;
  activeGrid.voxelSize = activeGrid.voxelSizeMeters;
  activeGrid.originX = 0;
  activeGrid.originY = 0;
  activeGrid.originZ = 0;

  const handle = buildCraftAssetHandle(entryId, activeGrid, {
    materialKeys: MATERIAL_SET,
    lodLevel: 0,
    pivotOrigin: 'feet_bottom_center',
  });

  return {
    ...handle,
    grid: activeGrid,
    materialKeys: MATERIAL_SET,
    lootMetadata,
    meta: {
      ...handle.meta,
      materialKeys: MATERIAL_SET,
      lootMetadata,
    },
  };
}

export const buildVisual = build;

export const entry = {
  id: entryId,
  name: 'Raw Trussed Fowl',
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
