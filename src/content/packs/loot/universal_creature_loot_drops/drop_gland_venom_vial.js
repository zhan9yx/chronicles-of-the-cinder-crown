import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'drop_gland_venom_vial';
const VS = 0.008;

export const lootMetadata = {
  taxonomyTags: ['snake', 'spider', 'scorpion', 'poison', 'alchemy'],
  dropDimension: 'alchemy_gland',
  tierHint: 'mid',
  tierTintSupported: true,
  cookingCategory: 'elixir_catalyst',
  forgingCategory: 'coating_agent',
  baseStackMax: 50,
  elementTintChannels: ['glass', 'glaze', 'emissive_rune'],
};

const PALETTE = {
  glassEdge: 0x8db8bf,
  glassPale: 0xb7d9dc,
  glassRim: 0xd3eced,
  glassBase: 0x6c939c,
  glassDeep: 0x567882,
  venomDeep: 0x1e5c2c,
  venomMid: 0x2f8737,
  venomBright: 0x56b847,
  venomCore: 0x9ef048,
  venomHot: 0xd6ff7a,
  corkDark: 0x6b472b,
  corkMid: 0x8f633e,
  corkLight: 0xb08152,
  waxDark: 0x5e1824,
  waxMid: 0x8c2434,
  waxLight: 0xb33b48,
  waxGloss: 0xd15e63,
};

function buildVenomVialGrid() {
  const dimX = 27;
  const dimY = 36;
  const dimZ = 27;
  const cx = 13;
  const cz = 13;
  const materialKeys = ['glass', 'timber', 'glaze', 'emissive_rune'];
  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys,
  });

  // Flat heavy glass foot and outer apothecary vial silhouette
  const profile = [
    { y: 0, rOuter: 6.2, rInner: 0.0, zone: 'foot' },
    { y: 1, rOuter: 7.0, rInner: 0.0, zone: 'foot' },
    { y: 2, rOuter: 7.4, rInner: 5.0, zone: 'belly' },
    { y: 3, rOuter: 8.1, rInner: 6.0, zone: 'belly' },
    { y: 4, rOuter: 8.6, rInner: 6.6, zone: 'belly' },
    { y: 5, rOuter: 9.0, rInner: 7.0, zone: 'belly' },
    { y: 6, rOuter: 9.2, rInner: 7.2, zone: 'belly' },
    { y: 7, rOuter: 9.3, rInner: 7.3, zone: 'belly' },
    { y: 8, rOuter: 9.2, rInner: 7.2, zone: 'belly' },
    { y: 9, rOuter: 9.0, rInner: 7.0, zone: 'belly' },
    { y: 10, rOuter: 8.6, rInner: 6.6, zone: 'belly' },
    { y: 11, rOuter: 8.2, rInner: 6.2, zone: 'belly' },
    { y: 12, rOuter: 7.6, rInner: 5.6, zone: 'shoulder' },
    { y: 13, rOuter: 7.0, rInner: 5.0, zone: 'shoulder' },
    { y: 14, rOuter: 6.2, rInner: 4.3, zone: 'shoulder' },
    { y: 15, rOuter: 5.4, rInner: 3.6, zone: 'shoulder' },
    { y: 16, rOuter: 4.6, rInner: 2.9, zone: 'shoulder' },
    { y: 17, rOuter: 4.0, rInner: 2.4, zone: 'neck' },
    { y: 18, rOuter: 3.7, rInner: 2.1, zone: 'neck' },
    { y: 19, rOuter: 3.6, rInner: 2.0, zone: 'neck' },
    { y: 20, rOuter: 3.6, rInner: 2.0, zone: 'neck' },
    { y: 21, rOuter: 3.7, rInner: 2.0, zone: 'neck' },
    { y: 22, rOuter: 3.9, rInner: 2.1, zone: 'neck' },
    { y: 23, rOuter: 4.2, rInner: 2.2, zone: 'neck' },
    { y: 24, rOuter: 4.9, rInner: 2.6, zone: 'lip' },
    { y: 25, rOuter: 5.3, rInner: 2.8, zone: 'lip' },
    { y: 26, rOuter: 5.0, rInner: 2.7, zone: 'lip' },
  ];

  // Carve thick glass vial body with vertical facet ribs for specular reads
  for (const row of profile) {
    const y = row.y;
    for (let z = 0; z < dimZ; z++) {
      for (let x = 0; x < dimX; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const dist = Math.hypot(dx, dz);
        const angle = Math.atan2(dz, dx);
        const facetBoost = row.zone === 'belly' ? Math.cos(angle * 8) * 0.28 : 0;
        const ro = row.rOuter + facetBoost;
        const ri = row.rInner;

        if (dist <= ro && dist >= ri) {
          if (row.zone === 'foot') {
            const c = dist > ro - 1.0 ? PALETTE.glassDeep : PALETTE.glassBase;
            grid.set(x, y, z, c, 'glass');
          } else if (row.zone === 'lip') {
            const c = y === 25 ? PALETTE.glassRim : PALETTE.glassPale;
            grid.set(x, y, z, c, 'glass');
          } else {
            const sunlit = dx + dz > 2 ? PALETTE.glassRim : dx < -2 ? PALETTE.glassDeep : PALETTE.glassEdge;
            const color = (y % 4 === 0 && dist > ro - 0.9) ? PALETTE.glassPale : sunlit;
            grid.set(x, y, z, color, 'glass');
          }
        }
      }
    }
  }

  // Interior solid-glaze venom ampoule suspended and anchored at inner base y=2..14
  for (let y = 2; y <= 14; y++) {
    const t = (y - 2) / 12;
    const ampouleR = y <= 4
      ? 4.4 + (y - 2) * 0.7
      : y <= 10
        ? 5.8 - Math.pow((y - 7) / 4.2, 2) * 1.1
        : 4.9 - (y - 10) * 0.85;
    for (let z = 0; z < dimZ; z++) {
      for (let x = 0; x < dimX; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const d = Math.hypot(dx, dz);
        if (d <= ampouleR) {
          const core = d < 2.2 && y >= 5 && y <= 10;
          if (core) {
            grid.set(x, y, z, (y === 7 || y === 8) ? PALETTE.venomHot : PALETTE.venomCore, 'emissive_rune');
          } else if (d < ampouleR - 0.9 && y >= 4 && y <= 12) {
            const stripe = ((x + y * 2 + z) % 5 === 0);
            grid.set(x, y, z, stripe ? PALETTE.venomCore : PALETTE.venomBright, 'emissive_rune');
          } else {
            const shade = t < 0.35 ? PALETTE.venomDeep : PALETTE.venomMid;
            grid.set(x, y, z, shade, 'glaze');
          }
        }
      }
    }
  }

  // Subtle exterior viewing windows along +X/-X/+Z/-Z so glowing venom core reads clearly through glass
  const windowAngles = [0, Math.PI * 0.5, Math.PI, -Math.PI * 0.5];
  for (let y = 5; y <= 11; y++) {
    const row = profile[y];
    for (const ang of windowAngles) {
      for (let spread = -0.22; spread <= 0.22; spread += 0.11) {
        const a = ang + spread;
        const rx = Math.round(cx + Math.cos(a) * row.rOuter);
        const rz = Math.round(cz + Math.sin(a) * row.rOuter);
        const glow = y >= 6 && y <= 9 && Math.abs(spread) < 0.12;
        grid.set(rx, y, rz, glow ? PALETTE.venomBright : PALETTE.venomMid, glow ? 'emissive_rune' : 'glaze');
      }
    }
  }

  // Carve wax neck seal collar with asymmetrical dripping tongues
  const dripLengths = [3, 6, 2, 8, 4, 2, 5, 3, 7, 2, 4, 3];
  for (let y = 16; y <= 26; y++) {
    for (let z = 0; z < dimZ; z++) {
      for (let x = 0; x < dimX; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const d = Math.hypot(dx, dz);
        const ang = (Math.atan2(dz, dx) + Math.PI * 2) % (Math.PI * 2);
        const sector = Math.floor((ang / (Math.PI * 2)) * dripLengths.length) % dripLengths.length;
        const dripBottom = 23 - dripLengths[sector];

        if (y >= 22 && y <= 24 && d >= 3.6 && d <= 5.4) {
          const c = y === 24 ? PALETTE.waxLight : (dx + dz > 1 ? PALETTE.waxMid : PALETTE.waxDark);
          grid.set(x, y, z, c, 'glaze');
        } else if (y >= dripBottom && y < 22 && d >= 3.4 && d <= 4.75) {
          const isTip = y === dripBottom;
          const phase = ((sector * 7 + y) % 3);
          if (phase === 0 || isTip || y >= 20) {
            grid.set(x, y, z, isTip ? PALETTE.waxGloss : PALETTE.waxMid, 'glaze');
          }
        }
      }
    }
  }

  // Small stamped wax medallion seal on front (+Z) shoulder
  for (let y = 19; y <= 23; y++) {
    for (let x = cx - 2; x <= cx + 2; x++) {
      const dist = Math.hypot(x - cx, y - 21);
      if (dist <= 2.2) {
        const c = dist < 1.1 ? PALETTE.waxGloss : PALETTE.waxLight;
        grid.set(x, y, cz + 5, c, 'glaze');
      }
    }
  }

  // Tapered cork stopper nested cleanly inside the vial lip (y=24..34)
  for (let y = 24; y <= 34; y++) {
    const t = (y - 24) / 10;
    const r = 2.6 + t * 1.45;
    for (let z = 0; z < dimZ; z++) {
      for (let x = 0; x < dimX; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const d = Math.hypot(dx, dz);
        if (d <= r) {
          const pore = ((x * 5 + y * 11 + z * 7) % 9 === 0);
          const color = y === 34
            ? (pore ? PALETTE.corkDark : PALETTE.corkLight)
            : pore
              ? PALETTE.corkDark
              : (dx > 0 ? PALETTE.corkLight : PALETTE.corkMid);
          grid.set(x, y, z, color, 'timber');
        }
      }
    }
  }

  // Small twine ring wrapped at base of cork lip
  for (let z = 0; z < dimZ; z++) {
    for (let x = 0; x < dimX; x++) {
      const d = Math.hypot(x - cx, z - cz);
      if (d >= 4.4 && d <= 5.5) {
        grid.set(x, 25, z, PALETTE.corkLight, 'timber');
      }
    }
  }

  grid.voxelSize = grid.voxelSizeMeters;
  grid.originX = 0;
  grid.originY = 0;
  grid.originZ = 0;
  return grid;
}

export function build(ctx = {}) {
  const baseGrid = buildVenomVialGrid();
  const isLod1 = (ctx.lodLevel ?? 0) >= 1;
  const activeGrid = isLod1 ? baseGrid.downsample(2) : baseGrid;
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
  name: 'Venom Gland Vial',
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
