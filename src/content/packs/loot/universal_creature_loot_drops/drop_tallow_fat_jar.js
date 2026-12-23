import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'drop_tallow_fat_jar';
const VS = 0.008;

export const lootMetadata = {
  taxonomyTags: ['beast', 'boar', 'pig', 'mammal', 'alchemy'],
  dropDimension: 'alchemy_gland',
  tierHint: 'low',
  tierTintSupported: true,
  cookingCategory: 'cooking_fat',
  forgingCategory: 'polish_wax',
  baseStackMax: 99,
  elementTintChannels: [],
};

const CROCK_PALETTE = {
  clayFoot: 0x5c3624,
  clayDark: 0x7a462c,
  clayMid: 0xa15d39,
  clayLight: 0xc2774b,
  glazeBand: 0x3b4e63,
  glazeRim: 0x56708c,
  tallowDeep: 0xd9cfa8,
  tallowMid: 0xebe3c5,
  tallowBright: 0xf7f2de,
  linenShadow: 0x998e77,
  linenMid: 0xbfb399,
  linenFold: 0xd9ceb4,
  twine: 0x6e4b2a,
  woodDark: 0x543822,
  woodMid: 0x7d5533,
  woodLight: 0xa6784c,
};

function assembleTallowCrock() {
  const sx = 29;
  const sy = 31;
  const sz = 29;
  const midX = 14;
  const midZ = 14;
  const materialKeys = ['tile', 'plaster', 'timber', 'fabric'];
  const grid = new VoxelCraftGrid(sx, sy, sz, {
    voxelSizeMeters: VS,
    materialKeys,
  });

  // Squat stoneware crock profile (y = 0..19)
  for (let y = 0; y <= 19; y++) {
    let rOuter;
    let rInner = 0;
    if (y === 0) rOuter = 8.4;
    else if (y === 1) rOuter = 9.4;
    else if (y <= 11) {
      const u = (y - 1) / 10;
      rOuter = 9.4 + Math.sin(u * Math.PI) * 2.1;
      rInner = y >= 3 ? rOuter - 2.2 : 0;
    } else if (y <= 16) {
      rOuter = 9.6 - (y - 11) * 0.35;
      rInner = rOuter - 2.0;
    } else if (y === 17) {
      rOuter = 8.2;
      rInner = 6.1;
    } else {
      rOuter = 9.2;
      rInner = 6.3;
    }

    for (let z = 0; z < sz; z++) {
      for (let x = 0; x < sx; x++) {
        const dx = x - midX;
        const dz = z - midZ;
        const d = Math.hypot(dx, dz);
        if (d <= rOuter && d >= rInner) {
          let c;
          if (y <= 1) {
            c = CROCK_PALETTE.clayFoot;
          } else if (y >= 11 && y <= 14) {
            c = y === 12 || y === 13 ? CROCK_PALETTE.glazeBand : CROCK_PALETTE.glazeRim;
          } else if (y >= 18) {
            c = CROCK_PALETTE.glazeRim;
          } else {
            const turnLine = y % 3 === 0;
            c = turnLine
              ? CROCK_PALETTE.clayDark
              : dx + dz > 1
                ? CROCK_PALETTE.clayLight
                : CROCK_PALETTE.clayMid;
          }
          grid.set(x, y, z, c, 'tile');
        }
      }
    }
  }

  // Brimming solid carved cream-ivory tallow/wax cap inside crock (y = 3..21)
  for (let y = 3; y <= 21; y++) {
    const r = y <= 18 ? 7.0 : y === 19 ? 6.5 : y === 20 ? 5.6 : 4.2;
    for (let z = 0; z < sz; z++) {
      for (let x = 0; x < sx; x++) {
        const dx = x - midX;
        const dz = z - midZ;
        const scoop = dx > 1 && dz > 0 ? Math.max(0, 1.3 - Math.hypot(dx - 2.5, dz - 1.5) * 0.35) : 0;
        const d = Math.hypot(dx, dz);
        if (d <= r && y <= 21 - scoop) {
          const c = y === 21
            ? CROCK_PALETTE.tallowBright
            : y >= 19
              ? CROCK_PALETTE.tallowMid
              : CROCK_PALETTE.tallowDeep;
          grid.set(x, y, z, c, 'plaster');
        }
      }
    }
  }

  // Draped pleated linen lid cloth tied over back-left half, folded back to expose tallow + spatula
  for (let y = 14; y <= 22; y++) {
    for (let z = 0; z < sz; z++) {
      for (let x = 0; x < sx; x++) {
        const dx = x - midX;
        const dz = z - midZ;
        const d = Math.hypot(dx, dz);
        const angle = Math.atan2(dz, dx);
        const pleat = Math.sin(angle * 9) * 0.45;
        const coverSide = (dx + dz * 0.55) < 2.2;
        if (!coverSide) continue;

        if (y >= 20 && y <= 22 && d <= 8.4) {
          const domeY = 22 - Math.floor((d / 8.4) * 1.4);
          if (y === domeY || y === domeY - 1) {
            const c = pleat > 0.1 ? CROCK_PALETTE.linenFold : CROCK_PALETTE.linenMid;
            grid.set(x, y, z, c, 'fabric');
          }
        } else if (y >= 14 && y <= 19 && d >= 8.3 && d <= 10.1 + pleat) {
          if (y === 17) {
            grid.set(x, y, z, CROCK_PALETTE.twine, 'fabric');
          } else {
            const c = pleat > 0.1 ? CROCK_PALETTE.linenMid : CROCK_PALETTE.linenShadow;
            grid.set(x, y, z, c, 'fabric');
          }
        }
      }
    }
  }

  // Tied linen cord wrapping full crock neck groove at y = 17
  for (let z = 0; z < sz; z++) {
    for (let x = 0; x < sx; x++) {
      const d = Math.hypot(x - midX, z - midZ);
      if (d >= 8.1 && d <= 9.15) {
        grid.set(x, 17, z, CROCK_PALETTE.twine, 'fabric');
      }
    }
  }

  // Small knot & trailing tie ends on -X front corner
  grid.set(midX - 9, 17, midZ + 2, CROCK_PALETTE.twine, 'fabric');
  grid.set(midX - 10, 16, midZ + 2, CROCK_PALETTE.linenFold, 'fabric');
  grid.set(midX - 10, 15, midZ + 3, CROCK_PALETTE.linenMid, 'fabric');

  // Carved wooden spatula rising diagonally from the open tallow side (+X/+Z)
  for (let s = 0; s <= 15; s++) {
    const px = Math.round(midX + 1.5 + s * 0.48);
    const py = Math.round(16 + s * 0.88);
    const pz = Math.round(midZ + 1.0 + s * 0.36);

    const bladeWidth = s <= 4 ? 1 : 0;
    for (let wx = -bladeWidth; wx <= bladeWidth; wx++) {
      const c = s <= 3
        ? CROCK_PALETTE.tallowBright
        : s >= 13
          ? CROCK_PALETTE.woodLight
          : (s % 2 === 0 ? CROCK_PALETTE.woodMid : CROCK_PALETTE.woodDark);
      const mat = s <= 3 ? 'plaster' : 'timber';
      grid.set(px + wx, py, pz, c, mat);
      grid.set(px + wx, py, pz + 1, c, mat);
    }
  }

  // Two stubby pinched clay ear handles on sides
  for (const side of [-1, 1]) {
    const hx = midX + side * 11;
    for (let y = 11; y <= 14; y++) {
      grid.set(hx, y, midZ, CROCK_PALETTE.clayLight, 'tile');
      grid.set(hx + side, y === 12 || y === 13 ? y : 12, midZ, CROCK_PALETTE.clayDark, 'tile');
      grid.set(hx, y, midZ + 1, CROCK_PALETTE.clayMid, 'tile');
      grid.set(hx, y, midZ - 1, CROCK_PALETTE.clayMid, 'tile');
    }
  }

  grid.voxelSize = grid.voxelSizeMeters;
  grid.originX = 0;
  grid.originY = 0;
  grid.originZ = 0;
  return grid;
}

export function build(ctx = {}) {
  const full = assembleTallowCrock();
  const activeGrid = (ctx.lodLevel ?? 0) >= 1 ? full.downsample(2) : full;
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
  name: 'Tallow Fat Jar',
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
