import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'drop_slime_gel_glob';
const VS = 0.008;

export const lootMetadata = {
  taxonomyTags: ['slime', 'ooze', 'amorphous', 'alchemy'],
  dropDimension: 'alchemy_gland',
  tierHint: 'low_mid',
  tierTintSupported: true,
  cookingCategory: 'elixir_catalyst',
  forgingCategory: 'adhesive_gel',
  baseStackMax: 99,
  elementTintChannels: ['glaze', 'glass', 'emissive_rune'],
};

const LEAF_TONES = {
  stem: 0x4f3a24,
  vein: 0x6b562e,
  dryDark: 0x5c5328,
  dryMid: 0x7a6f33,
  dryWarm: 0x99883f,
  curlEdge: 0xb59c52,
};

const GEL_TONES = {
  rimDeep: 0x165e6b,
  bodyTeal: 0x228994,
  bodyAqua: 0x3bb5ba,
  sheenIce: 0x79dde0,
  glassLip: 0xb8f3f5,
  coreGlow: 0x66ffcf,
  coreBright: 0xc2ffeb,
  bubble: 0xe6ffff,
};

function insideLeaf(lx, lz) {
  // Elongated almond leaf centered near origin along X with slight S-curve
  const curve = Math.sin(lx * 0.17) * 1.4;
  const az = lz - curve;
  const nx = lx / 14.5;
  if (Math.abs(nx) > 1.0) return false;
  const halfWidth = 11.0 * Math.pow(1 - nx * nx, 0.72) * (1 - 0.16 * nx);
  return Math.abs(az) <= halfWidth;
}

function createSlimeGelScene() {
  const w = 31;
  const h = 25;
  const d = 31;
  const cx = 15;
  const cz = 15;
  const mats = ['glaze', 'glass', 'emissive_rune', 'foliage'];
  const g = new VoxelCraftGrid(w, h, d, { voxelSizeMeters: VS, materialKeys: mats });

  // Layer 1: Shallow curled dry leaf dish grounded cleanly at y = 0
  for (let z = 0; z < d; z++) {
    for (let x = 0; x < w; x++) {
      const lx = x - cx;
      const lz = z - cz;
      if (!insideLeaf(lx, lz)) continue;

      const edgeDist = Math.hypot(lx / 14.5, lz / 11.0);
      const lift = edgeDist > 0.62 ? Math.pow((edgeDist - 0.62) / 0.42, 1.8) * 3.8 : 0;
      const tipLift = lx > 10 ? (lx - 10) * 0.55 : lx < -10 ? (-10 - lx) * 0.3 : 0;
      const baseY = Math.min(5, Math.max(0, Math.round(lift + tipLift)));

      const isMidrib = Math.abs(lz - Math.sin(lx * 0.17) * 1.4) < 0.9;
      const isSideVein = Math.abs((Math.abs(lz) - (lx + 12) * 0.42) % 4.5) < 0.55 && edgeDist < 0.85;
      const tone = isMidrib
        ? LEAF_TONES.vein
        : isSideVein
          ? LEAF_TONES.dryDark
          : baseY >= 3
            ? LEAF_TONES.curlEdge
            : baseY >= 2
              ? LEAF_TONES.dryWarm
              : (x + z) % 3 === 0
                ? LEAF_TONES.dryDark
                : LEAF_TONES.dryMid;

      g.set(x, baseY, z, tone, 'foliage');
      // Thicken central bowl underside so leaf sits flat on y = 0 with solid support
      if (baseY > 0 && edgeDist < 0.78) {
        for (let py = 0; py < baseY; py++) {
          g.set(x, py, z, LEAF_TONES.dryDark, 'foliage');
        }
      }
      if (baseY === 0 && edgeDist < 0.72) {
        g.set(x, 1, z, isMidrib ? LEAF_TONES.vein : LEAF_TONES.dryMid, 'foliage');
      }
    }
  }

  // Short curved dry petiole stem at -X end of leaf
  const stemPts = [
    [1, 3, 14], [2, 2, 14], [3, 2, 15], [4, 1, 15], [5, 1, 15],
  ];
  for (const [sx, sy, sz] of stemPts) {
    g.set(sx, sy, sz, LEAF_TONES.stem, 'foliage');
    g.set(sx, Math.max(0, sy - 1), sz, LEAF_TONES.dryDark, 'foliage');
  }

  // Layer 2: Crystal-glaze slime gel dome nestled inside the leaf bowl
  const lobes = [
    { ox: 0, oz: 0, rx: 9.8, ry: 12.2, rz: 9.2, base: 2 },
    { ox: 3.4, oz: -2.6, rx: 5.5, ry: 8.6, rz: 5.2, base: 2 },
    { ox: -3.8, oz: 2.2, rx: 5.1, ry: 7.4, rz: 4.8, base: 2 },
    { ox: 1.5, oz: 4.5, rx: 4.4, ry: 5.4, rz: 4.1, base: 2 },
  ];

  for (let y = 2; y <= 23; y++) {
    for (let z = 0; z < d; z++) {
      for (let x = 0; x < w; x++) {
        const dx = x - cx;
        const dz = z - cz;
        let maxField = -999;

        for (const lobe of lobes) {
          const ex = (dx - lobe.ox) / lobe.rx;
          const ez = (dz - lobe.oz) / lobe.rz;
          const ey = (y - lobe.base) / lobe.ry;
          if (ey < -0.1) continue;
          // Flattened base skirt pooling naturally inside leaf dish
          const skirt = ey < 0.25 ? 0.14 * (1 - ey / 0.25) : 0;
          const field = 1.0 - Math.sqrt(ex * ex + ey * ey * 1.15 + ez * ez) + skirt;
          if (field > maxField) maxField = field;
        }

        if (maxField <= 0) continue;

        const innerDist = Math.hypot(dx, (y - 9.5) * 1.05, dz);
        if (innerDist < 3.4) {
          g.set(x, y, z, innerDist < 1.9 ? GEL_TONES.coreBright : GEL_TONES.coreGlow, 'emissive_rune');
        } else if (maxField < 0.16) {
          // Outer glassy meniscus rim
          const topHighlight = y >= 15 && dx + dz > 1;
          const c = topHighlight ? GEL_TONES.glassLip : (y < 6 ? GEL_TONES.rimDeep : GEL_TONES.sheenIce);
          g.set(x, y, z, c, 'glass');
        } else if (maxField < 0.42) {
          const band = (y + x - z) % 5 === 0;
          g.set(x, y, z, band ? GEL_TONES.sheenIce : GEL_TONES.bodyAqua, 'glaze');
        } else {
          g.set(x, y, z, y > 11 ? GEL_TONES.bodyAqua : GEL_TONES.bodyTeal, 'glaze');
        }
      }
    }
  }

  // Layer 3: Sculpted glistening surface dew nodules and trapped air bubbles (attached to dome)
  const bubbles = [
    [cx + 3, 14, cz + 2, GEL_TONES.bubble, 'glass'],
    [cx + 2, 14, cz + 2, GEL_TONES.glassLip, 'glass'],
    [cx - 3, 12, cz - 2, GEL_TONES.bubble, 'glass'],
    [cx + 1, 14, cz + 1, GEL_TONES.coreBright, 'emissive_rune'],
    [cx - 4, 8, cz + 4, GEL_TONES.sheenIce, 'glass'],
    [cx + 5, 9, cz - 4, GEL_TONES.coreGlow, 'emissive_rune'],
  ];
  for (const [bx, by, bz, color, mat] of bubbles) {
    g.set(bx, by, bz, color, mat);
  }

  // Lower pooling drip pearls hugging the upper leaf inner rim (always connected to dome)
  const rimDrops = [
    [cx + 7, 3, cz + 3], [cx + 7, 4, cz + 2],
    [cx - 7, 3, cz - 2], [cx - 6, 4, cz - 3],
    [cx + 2, 3, cz + 7], [cx - 2, 3, cz - 6],
  ];
  for (const [rx, ry, rz] of rimDrops) {
    g.set(rx, ry, rz, GEL_TONES.sheenIce, 'glass');
    g.set(rx, Math.max(1, ry - 1), rz, GEL_TONES.rimDeep, 'glaze');
  }

  // Remove any stray disconnected singletons if present
  if (typeof g.keepLargestComponent === 'function') {
    g.keepLargestComponent();
  }

  g.voxelSize = g.voxelSizeMeters;
  g.originX = 0;
  g.originY = 0;
  g.originZ = 0;
  return g;
}

export function build(ctx = {}) {
  const fullGrid = createSlimeGelScene();
  const activeGrid = (ctx.lodLevel ?? 0) >= 1 ? fullGrid.downsample(2) : fullGrid;
  activeGrid.voxelSize = activeGrid.voxelSizeMeters;
  activeGrid.originX = 0;
  activeGrid.originY = 0;
  activeGrid.originZ = 0;
  const materialKeys = [...activeGrid.materialKeys];
  const handle = buildCraftAssetHandle(entryId, activeGrid, {
    lodLevel: 0,
    materialKeys,
  });
  return {
    ...handle,
    grid: activeGrid,
    materialKeys,
    lootMetadata,
    meta: { ...handle.meta, materialKeys, lootMetadata },
  };
}

export const buildVisual = build;

export const entry = {
  id: entryId,
  name: 'Slime Gel Glob',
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
