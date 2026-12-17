/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/cul_p2_harvest_eighttreasure_platter.js
 * Harvest Eight-Treasure Platter: octagonal vermilion-lacquer compartmentalized harvest
 * snack tray grounded at gy = 0, with gilded corner rims and 8 radial wooden dividers
 * separating 8 outer bays (ruby candied jujubes, golden glazed apricots, roasted chestnuts,
 * amber honey-walnuts, ivory sugared lotus seeds, jade candied melon strips, toasted pine
 * nuts, crimson hawthorn rolls) around a central round dish of golden osmanthus rice cakes.
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_snk_harvest_eighttreasure_platter';

export const spec = Object.freeze({
  id: entryId,
  name: '丰收八宝果脯拼盘',
  category: 'small_prop',
  subCategory: 'culinary_snacks',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'ambient', foodSurfaceY: 0.06 }),
  serving: Object.freeze({ portions: 8, style: 'shared_platter' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['plate', 'pastry', 'tea_tray', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.38, 0.10, 0.38]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.38, 0.10, 0.38]),
      }),
    ]),
  }),
});

const VS = 0.006;

function hash01(x, y, z, seed = 83) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 1274126177) ^ (seed * 2654435761)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function octDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.70710678);
}

function buildOctagonalTray(g, isLod1, cx, cz) {
  const footWood = paint('timber', 0x331915);
  const vermilion = paint('glaze', 0xa6201c);
  const deepLacquer = paint('glaze', 0x7d1613);
  const dividerWood = paint('timber', 0x522a1a);
  const gold = paint('metal', 0xd6a644);
  const brightGold = 0xf2cf72;

  const profile = [
    [0, 24.8],
    [1, 25.4],
    [2, 27.6],
    [3, 29.0],
    [4, 29.5],
    [5, 29.8],
    [6, 30.0],
    [7, 30.2],
    [8, 30.4],
  ];

  for (const [y, maxR] of profile) {
    const rCeil = Math.ceil(maxR);
    for (let z = cz - rCeil; z <= cz + rCeil; z += 1) {
      for (let x = cx - rCeil; x <= cx + rCeil; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const od = octDist(dx, dz);
        if (od > maxR) continue;

        // Strictly flat grounded octagonal foot at gy = 0..1
        if (y <= 1) {
          g.set(x, y, z, footWood(x, y, z), 1);
          continue;
        }

        // Solid lacquered tray base at gy = 2..3
        if (y <= 3) {
          g.set(x, y, z, y === 2 ? deepLacquer(x, y, z) : vermilion(x, y, z), 'glazed_ceramic');
          continue;
        }

        // Outer octagonal walls (y = 4..8)
        if (od > 27.6) {
          const isVertex =
            Math.abs(Math.abs(dx) - Math.abs(dz)) > 10.5 &&
            Math.abs(Math.abs(dx) - Math.abs(dz)) < 17.5;
          if (y === 8 || (y === 7 && isVertex)) {
            g.set(x, y, z, isVertex ? brightGold : gold(x, y, z), 'hammered_brass');
          } else {
            g.set(x, y, z, vermilion(x, y, z), 'glazed_ceramic');
          }
          continue;
        }

        // Central round dish partition wall (r = 10.3..11.9)
        const rad = Math.hypot(dx, dz);
        if (rad >= 10.3 && rad <= 11.9) {
          if (y === 8) {
            g.set(x, y, z, gold(x, y, z), 'hammered_brass');
          } else {
            g.set(x, y, z, vermilion(x, y, z), 'glazed_ceramic');
          }
          continue;
        }

        // 8 radial wooden dividers separating the 8 outer bays
        if (rad > 11.7 && od <= 27.8) {
          const ang = Math.atan2(dz, dx);
          // Dividers sit at odd multiples of PI/8 (22.5, 67.5, ...)
          const sector = ((ang / (Math.PI / 4)) + 8.5) % 1;
          const distToSeam = Math.min(sector, 1 - sector) * (Math.PI / 4) * rad;
          if (distToSeam <= 0.85) {
            const col = y === 8 ? gold(x, y, z) : dividerWood(x, y, z);
            g.set(x, y, z, col, y === 8 ? 'hammered_brass' : 1);
          }
        }
      }
    }
  }

  // Raised gilded corner clasps & fine rim beading (LOD0 only for beading)
  for (let i = 0; i < 8; i += 1) {
    const a = (i + 0.5) * (Math.PI / 4);
    const vx = Math.round(cx + Math.cos(a) * 31.2);
    const vz = Math.round(cz + Math.sin(a) * 31.2);
    g.ellipsoid(vx, 8.5, vz, 1.4, 0.9, 1.4, brightGold, 'hammered_brass');
    if (!isLod1) {
      const mx = Math.round(cx + Math.cos(i * (Math.PI / 4)) * 29.5);
      const mz = Math.round(cz + Math.sin(i * (Math.PI / 4)) * 29.5);
      g.set(mx, 9, mz, brightGold, 'hammered_brass');
    }
  }
}

function buildEightBays(g, isLod1, cx, cz) {
  // Helper to place items inside bay k (0..7) centered at angle k * PI / 4
  const bayPos = (bayIdx, radius, angleOffset) => {
    const a = bayIdx * (Math.PI / 4) + angleOffset;
    return [cx + Math.cos(a) * radius, cz + Math.sin(a) * radius];
  };

  // Base cushion fill per bay so trays look generously heaped (y = 4..6)
  const bayFillSpecs = [
    { colA: 0x7a121a, colB: 0x991c24, mat: 'glazed_ceramic' }, // 0: Jujubes
    { colA: 0xd97416, colB: 0xeb9226, mat: 'glazed_ceramic' }, // 1: Apricots
    { colA: 0x522614, colB: 0x6b351d, mat: 1 },                // 2: Chestnuts
    { colA: 0x8f501e, colB: 0xb06a29, mat: 'glazed_ceramic' }, // 3: Honey-walnuts
    { colA: 0xe6dac0, colB: 0xf2ead6, mat: 1 },                // 4: Lotus seeds
    { colA: 0x76b072, colB: 0x95cc8d, mat: 'glazed_ceramic' }, // 5: Candied melon
    { colA: 0xd6b880, colB: 0xe6cfa0, mat: 1 },                // 6: Pine nuts
    { colA: 0xa6202b, colB: 0xc4313d, mat: 1 },                // 7: Hawthorn rolls
  ];

  for (let z = cz - 27; z <= cz + 27; z += 1) {
    for (let x = cx - 27; x <= cx + 27; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const rad = Math.hypot(dx, dz);
      const od = octDist(dx, dz);
      if (rad <= 12.2 || od > 27.1) continue;
      const ang = Math.atan2(dz, dx);
      const bayIdx = ((Math.round(ang / (Math.PI / 4)) % 8) + 8) % 8;
      const sector = ((ang / (Math.PI / 4)) + 8.5) % 1;
      const distToSeam = Math.min(sector, 1 - sector) * (Math.PI / 4) * rad;
      if (distToSeam <= 1.05) continue;

      const specFill = bayFillSpecs[bayIdx];
      const h = hash01(x, 5, z, 31 + bayIdx * 7);
      const topY = rad > 15 && rad < 23.5 ? 6 : 5;
      for (let y = 4; y <= topY; y += 1) {
        g.set(x, y, z, h > 0.5 ? specFill.colA : specFill.colB, specFill.mat);
      }
    }
  }

  // Bay 0: Ruby Candied Jujubes
  const jujubeOffsets = [
    [16, -0.18], [17, 0.16], [21, -0.22], [22, 0.0], [21, 0.22], [25, -0.1], [25, 0.12],
  ];
  for (let i = 0; i < jujubeOffsets.length; i += 1) {
    const [r, ao] = jujubeOffsets[i];
    const [jx, jz] = bayPos(0, r, ao);
    g.ellipsoid(
      jx,
      7.2 + (i % 2) * 0.8,
      jz,
      2.3,
      1.6,
      1.7,
      (x, y, z) => (y >= 9 ? 0xb5242d : (x + z) % 2 === 0 ? 0x8c161e : 0x6b0e15),
      'glazed_ceramic'
    );
  }

  // Bay 1: Golden Glazed Apricots
  const apricotOffsets = [
    [16, -0.16], [17, 0.17], [21, -0.2], [21.5, 0.04], [21, 0.22], [25, -0.08], [25, 0.13],
  ];
  for (let i = 0; i < apricotOffsets.length; i += 1) {
    const [r, ao] = apricotOffsets[i];
    const [ax, az] = bayPos(1, r, ao);
    g.ellipsoid(
      ax,
      7.3 + (i % 2) * 0.7,
      az,
      2.2,
      1.5,
      2.0,
      (x, y, z) => (y >= 9 ? 0xf7b03b : (x + z) % 2 === 0 ? 0xe6841c : 0xc96610),
      'glazed_ceramic'
    );
  }

  // Bay 2: Roasted Chestnuts with split golden meat cracks
  const chestnutOffsets = [
    [16, -0.15], [17, 0.18], [21, -0.21], [21.5, 0.0], [21, 0.22], [25, -0.11], [25, 0.11],
  ];
  for (let i = 0; i < chestnutOffsets.length; i += 1) {
    const [r, ao] = chestnutOffsets[i];
    const [kx, kz] = bayPos(2, r, ao);
    g.ellipsoid(
      kx,
      7.4 + (i % 2) * 0.8,
      kz,
      2.1,
      1.7,
      2.0,
      (x, y, z) => {
        if (y >= 9 && Math.abs(x - kx) < 0.8) return 0xebd080;
        return (x + y + z) % 2 === 0 ? 0x5c2c17 : 0x421e0e;
      },
      1
    );
  }

  // Bay 3: Amber Honey-Walnuts
  const walnutOffsets = [
    [16, -0.16], [17, 0.16], [21, -0.2], [22, 0.02], [21, 0.21], [25, -0.1], [25, 0.12],
  ];
  for (let i = 0; i < walnutOffsets.length; i += 1) {
    const [r, ao] = walnutOffsets[i];
    const [wx, wz] = bayPos(3, r, ao);
    g.ellipsoid(
      wx,
      7.4 + (i % 2) * 0.7,
      wz,
      2.2,
      1.6,
      1.9,
      (x, y, z) => {
        const h = hash01(x, y, z, 97 + i);
        if (!isLod1 && y >= 9 && h > 0.85) return 0xf5e8c8;
        return h > 0.5 ? 0xba722d : 0x96551e;
      },
      'glazed_ceramic'
    );
  }

  // Bay 4: Ivory Sugared Lotus Seeds
  const lotusOffsets = [
    [15.5, -0.18], [16.5, 0.14], [19.5, -0.22], [20, 0.0], [20, 0.22],
    [23.5, -0.18], [24, 0.02], [23.5, 0.2], [26, -0.08], [26, 0.1],
  ];
  for (let i = 0; i < lotusOffsets.length; i += 1) {
    const [r, ao] = lotusOffsets[i];
    const [lx, lz] = bayPos(4, r, ao);
    g.ellipsoid(
      lx,
      7.2 + (i % 2) * 0.7,
      lz,
      1.6,
      1.4,
      1.6,
      (x, y, z) => (y >= 9 ? 0xfaf7ef : (x + z) % 2 === 0 ? 0xf2ead6 : 0xe0d2b4),
      1
    );
  }

  // Bay 5: Jade Candied Melon Strips
  for (let i = 0; i < 6; i += 1) {
    const r = 16.5 + (i % 3) * 3.5;
    const ao = -0.18 + (i % 2) * 0.34;
    const [mx, mz] = bayPos(5, r, ao);
    const y0 = 7 + (i % 2);
    g.box(
      Math.round(mx - 2),
      y0,
      Math.round(mz - 1),
      Math.round(mx + 2),
      y0 + 1,
      Math.round(mz + 1),
      (x, y, z) => (y === y0 + 1 && (x + z) % 3 === 0 ? 0xeaf2e4 : (x + y) % 2 === 0 ? 0x8cc985 : 0x6ba665),
      'glazed_ceramic'
    );
  }

  // Bay 6: Toasted Pine Nuts (dense fine kernels in LOD0, simplified mound in LOD1)
  const pineCount = isLod1 ? 7 : 20;
  for (let i = 0; i < pineCount; i += 1) {
    const r = 15.5 + hash01(i, 1, 7, 131) * 10.0;
    const ao = (hash01(i, 2, 11, 137) - 0.5) * 0.48;
    const [px, pz] = bayPos(6, r, ao);
    const py = 6.8 + (r > 17 && r < 23 ? 1.2 : 0.4) + (i % 2) * 0.5;
    g.ellipsoid(
      px,
      py,
      pz,
      isLod1 ? 1.8 : 1.2,
      isLod1 ? 1.2 : 0.9,
      isLod1 ? 1.5 : 1.0,
      (x, y, z) => (hash01(x, y, z, 149) > 0.72 ? 0x9e6e36 : (x + z) % 2 === 0 ? 0xe8d2a2 : 0xd6b67c),
      1
    );
  }

  // Bay 7: Crimson Hawthorn Rolls
  const rollOffsets = [
    [16.5, -0.15], [17.5, 0.16], [21, -0.2], [21.5, 0.02], [21, 0.22], [25, -0.09], [25, 0.12],
  ];
  for (let i = 0; i < rollOffsets.length; i += 1) {
    const [r, ao] = rollOffsets[i];
    const [hx, hz] = bayPos(7, r, ao);
    g.ellipsoid(
      hx,
      7.3 + (i % 2) * 0.8,
      hz,
      1.6,
      1.6,
      2.3,
      (x, y, z) => {
        const endFace = Math.abs(z - hz) > 1.7 && Math.hypot(x - hx, y - (7.3 + (i % 2) * 0.8)) < 0.9;
        if (endFace) return 0xe89ca2;
        return (x + y) % 2 === 0 ? 0xc92e3a : 0x9c1c26;
      },
      1
    );
  }
}

function buildCentralOsmanthusCakes(g, isLod1, cx, cz) {
  // Central round dish filled with stacked golden osmanthus rice cakes (y = 4..12, foodSurfaceY = 0.06m)
  const bottomCakes = [
    [cx - 4, 4, cz - 4],
    [cx + 1, 4, cz - 4],
    [cx - 4, 4, cz + 1],
    [cx + 1, 4, cz + 1],
  ];
  const topCakes = [
    [cx - 3, 8, cz - 2],
    [cx + 1, 8, cz - 1],
    [cx - 1, 10, cz - 2],
  ];

  const drawCake = (x0, y0, z0, w, h, d) => {
    for (let y = y0; y < y0 + h; y += 1) {
      for (let z = z0; z < z0 + d; z += 1) {
        for (let x = x0; x < x0 + w; x += 1) {
          if (Math.hypot(x - cx, z - cz) > 9.8) continue;
          const isTop = y === y0 + h - 1;
          const rnd = hash01(x, y, z, 173);
          let col = rnd > 0.45 ? 0xf5ecd6 : 0xeae0c3;
          if (isTop) {
            col = rnd > 0.65 ? 0xf2c963 : 0xe3b142;
            if (!isLod1 && rnd > 0.82) {
              col = rnd > 0.91 ? 0xd97d14 : 0xf5a81d;
            }
          }
          g.set(x, y, z, col, 1);
        }
      }
    }
  };

  for (const [x0, y0, z0] of bottomCakes) {
    drawCake(x0, y0, z0, 4, 4, 4);
  }
  for (const [x0, y0, z0] of topCakes) {
    drawCake(x0, y0, z0, 4, 3, 4);
  }

  // Fine dried golden osmanthus flower petal scatter on top cake (LOD0 only)
  if (!isLod1) {
    for (let z = cz - 5; z <= cz + 5; z += 1) {
      for (let x = cx - 5; x <= cx + 5; x += 1) {
        if (hash01(x, 13, z, 191) > 0.84) {
          for (let y = 13; y >= 9; y -= 1) {
            if (g.isSolid(x, y, z)) {
              g.set(x, Math.min(14, y + 1), z, (x + z) % 2 === 0 ? 0xf5a81d : 0xd97d14, 1);
              break;
            }
          }
        }
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(64, 18, 64, VS);
  const cx = 32;
  const cz = 32;

  buildOctagonalTray(g, isLod1, cx, cz);
  buildEightBays(g, isLod1, cx, cz);
  buildCentralOsmanthusCakes(g, isLod1, cx, cz);

  const handle = finish(id, g, ctx, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.groundOffsetY = 0;
  handle.kineticParts = [];
  return handle;
}
