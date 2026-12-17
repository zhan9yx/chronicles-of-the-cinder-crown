/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/cul_p2_herbal_simmered_venison.js
 * Herbal Simmered Venison: forest-green glazed oval Dutch-oven cocotte grounded at gy = 0
 * with hammered-brass side handles; filled with deep ruby-wine venison stew broth,
 * tender seared venison medallions, dark purple juniper berries, glazed parsnip chunks,
 * roasted carrots, pearl onions, and fresh thyme and bay leaf sprigs on top.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_feast_herbal_simmered_venison';

export const spec = Object.freeze({
  id: entryId,
  name: '香草慢炖鹿肉',
  category: 'small_prop',
  subCategory: 'culinary_feast',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.09 }),
  serving: Object.freeze({ portions: 4, style: 'shared_pot' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['bowl', 'plate', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.33, 0.126, 0.234]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.33, 0.126, 0.234]),
      }),
    ]),
  }),
});

const VS = 0.006;

function hash01(x, y, z, seed = 41) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 1274126177) ^ (seed * 2654435761)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function buildOvalCocotte(g, isLod1, cx, cz) {
  const forestGreen = paint('glaze', 0x225639);
  const deepPine = paint('glaze', 0x18402a);
  const sunlitPine = paint('glaze', 0x2e6d48);
  const creamEnamel = paint('glaze', 0xebe2ce);
  const castIron = paint('metal', 0x2f3239);
  const brass = paint('metal', 0xc99a40);
  const brightBrass = 0xe8c36b;

  // Profile [y, rx, rz] for oval enameled cast-iron Dutch-oven cocotte
  const profile = [
    [0, 17.8, 14.2],
    [1, 18.6, 15.0],
    [2, 20.0, 16.2],
    [3, 21.0, 17.0],
    [4, 21.6, 17.6],
    [5, 22.0, 18.0],
    [6, 22.2, 18.2],
    [7, 22.5, 18.4],
    [8, 22.3, 18.2],
    [9, 22.4, 18.3],
    [10, 22.5, 18.4],
    [11, 22.6, 18.5],
    [12, 22.6, 18.5],
    [13, 22.7, 18.6],
    [14, 22.8, 18.7],
    [15, 22.9, 18.8],
    [16, 23.2, 19.0],
    [17, 23.5, 19.3],
    [18, 23.1, 18.9],
  ];

  for (const [y, rx, rz] of profile) {
    const x0 = Math.floor(cx - rx);
    const x1 = Math.ceil(cx + rx);
    const z0 = Math.floor(cz - rz);
    const z1 = Math.ceil(cz + rz);
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const d = Math.hypot((x - cx) / rx, (z - cz) / rz);
        if (d > 1.0) continue;

        // Strictly flat unglazed cast-iron base at gy = 0..1
        if (y <= 1) {
          g.set(x, y, z, castIron(x, y, z), 1);
          continue;
        }

        // Hollow interior above y = 11
        if (y >= 12) {
          const innerRx = rx - 2.3;
          const innerRz = rz - 2.3;
          const innerD = Math.hypot((x - cx) / innerRx, (z - cz) / innerRz);
          if (innerD <= 1.0) continue;

          // Warm cream enamel inner wall visible above stew line
          const midD = Math.hypot((x - cx) / (rx - 1.2), (z - cz) / (rz - 1.2));
          if (y === 18) {
            g.set(x, y, z, castIron(x, y, z), 1);
          } else if (midD <= 1.0) {
            g.set(x, y, z, creamEnamel(x, y, z), 'glazed_ceramic');
          } else {
            const col = y >= 15 ? sunlitPine(x, y, z) : forestGreen(x, y, z);
            g.set(x, y, z, col, 'glazed_ceramic');
          }
          continue;
        }

        // Lower exterior body (y = 2..11)
        const col = y <= 5 ? deepPine(x, y, z) : y === 7 ? sunlitPine(x, y, z) : forestGreen(x, y, z);
        g.set(x, y, z, col, 'glazed_ceramic');
      }
    }
  }

  // Twin arched hammered-brass side handles on -X and +X ends
  for (const side of [-1, 1]) {
    const baseX = cx + side * 23;
    const midX = cx + side * 25;
    const outX = cx + side * 27;

    // Brass mounting brackets
    g.box(
      Math.min(baseX, baseX + side),
      14,
      cz - 5,
      Math.max(baseX, baseX + side),
      16,
      cz - 3,
      brass,
      'glazed_ceramic'
    );
    g.box(
      Math.min(baseX, baseX + side),
      14,
      cz + 3,
      Math.max(baseX, baseX + side),
      16,
      cz + 5,
      brass,
      'glazed_ceramic'
    );

    // Curved handle loop
    strand(
      g,
      [
        [baseX, 15, cz - 4],
        [midX, 16, cz - 5],
        [outX, 17, cz - 3],
        [outX, 17, cz + 3],
        [midX, 16, cz + 5],
        [baseX, 15, cz + 4],
      ],
      brass,
      0.95,
      'glazed_ceramic'
    );

    if (!isLod1) {
      g.set(baseX + side, 15, cz - 4, brightBrass, 'glazed_ceramic');
      g.set(baseX + side, 15, cz + 4, brightBrass, 'glazed_ceramic');
      g.set(outX, 18, cz, brightBrass, 'glazed_ceramic');
    }
  }
}

function buildVenisonStew(g, isLod1, cx, cz) {
  // Deep ruby-wine venison stew broth filling y = 12..15 (foodSurfaceY = 15 * 0.006 = 0.090m)
  for (let y = 12; y <= 15; y += 1) {
    const rx = 20.4;
    const rz = 16.4;
    for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z += 1) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x += 1) {
        const d = Math.hypot((x - cx) / rx, (z - cz) / rz);
        if (d > 1.0) continue;
        const h = hash01(x, y, z, 53);
        const ring = Math.sin(d * 10 + Math.atan2(z - cz, x - cx) * 2);
        let col = 0x631621;
        if (y === 15) {
          if (ring > 0.65 && h > 0.45) col = 0x8f2936;
          else if (h > 0.65) col = 0x781e2a;
          else if (h < 0.25) col = 0x4a1019;
        } else {
          col = 0x4f111b;
        }
        g.set(x, y, z, col, 'glazed_ceramic');
      }
    }
  }

  // Tender seared venison medallions (6 thick oval medallions)
  const medallions = [
    [cx - 8, 15.6, cz - 4, 3.6, 1.9, 2.8],
    [cx + 1, 15.8, cz - 6, 3.4, 1.9, 2.6],
    [cx + 10, 15.5, cz - 3, 3.3, 1.8, 2.7],
    [cx - 10, 15.5, cz + 4, 3.4, 1.8, 2.6],
    [cx - 1, 15.9, cz + 2, 3.8, 2.0, 3.0],
    [cx + 8, 15.6, cz + 5, 3.5, 1.8, 2.7],
  ];
  for (let mi = 0; mi < medallions.length; mi += 1) {
    const [mx, my, mz, rx, ry, rz] = medallions[mi];
    g.ellipsoid(
      mx,
      my,
      mz,
      rx,
      ry,
      rz,
      (x, y, z) => {
        const h = hash01(x, y, z, 67 + mi * 5);
        const sear = (x + z) % 4 === 0 && y >= 17;
        if (sear) return 0x3b150e;
        if (y >= 17 && h > 0.55) return 0x521f16;
        return h > 0.45 ? 0x732d20 : 0x873a29;
      },
      1
    );
  }

  // Glazed pale-ivory parsnip chunks with caramelized golden edges
  const parsnips = [
    [cx - 4, 15.6, cz - 9, 2.3, 1.5, 1.8],
    [cx + 6, 15.6, cz - 8, 2.2, 1.5, 1.9],
    [cx - 14, 15.5, cz, 2.1, 1.4, 1.8],
    [cx + 14, 15.5, cz + 1, 2.2, 1.4, 1.8],
    [cx - 5, 15.6, cz + 9, 2.3, 1.5, 1.9],
    [cx + 4, 15.5, cz + 9, 2.1, 1.4, 1.8],
  ];
  for (const [px, py, pz, rx, ry, rz] of parsnips) {
    g.ellipsoid(
      px,
      py,
      pz,
      rx,
      ry,
      rz,
      (x, y, z) => {
        const h = hash01(x, y, z, 83);
        if (y >= 17 && h > 0.62) return 0xc78d3c;
        return h > 0.35 ? 0xefe4c4 : 0xdfd0a6;
      },
      1
    );
  }

  // Roasted honey-glazed carrot chunks
  const carrots = [
    [cx - 12, 15.6, cz - 7, 2.1, 1.5, 1.9],
    [cx + 5, 15.7, cz - 1, 2.0, 1.5, 1.8],
    [cx - 5, 15.7, cz + 3, 2.0, 1.5, 1.9],
    [cx + 13, 15.5, cz - 6, 1.9, 1.4, 1.8],
    [cx - 11, 15.5, cz + 8, 2.0, 1.4, 1.8],
    [cx + 12, 15.5, cz + 7, 1.9, 1.4, 1.8],
  ];
  for (const [kx, ky, kz, rx, ry, rz] of carrots) {
    g.ellipsoid(
      kx,
      ky,
      kz,
      rx,
      ry,
      rz,
      (x, y, z) => {
        const h = hash01(x, y, z, 97);
        if (y >= 17 && h > 0.68) return 0xb84610;
        return h > 0.45 ? 0xe86c1e : 0xf28e3a;
      },
      1
    );
  }

  // Braised wine-tinted pearl onions
  const onions = [
    [cx - 2, 15.7, cz - 11],
    [cx - 15, 15.6, cz - 4],
    [cx + 15, 15.6, cz - 2],
    [cx - 2, 15.7, cz + 11],
    [cx + 6, 15.7, cz + 1],
    [cx - 6, 15.7, cz - 1],
  ];
  for (const [ox, oy, oz] of onions) {
    g.ellipsoid(
      ox,
      oy,
      oz,
      1.7,
      1.4,
      1.6,
      (x, y, z) => (y >= 17 ? 0xede0e6 : (x + z) % 2 === 0 ? 0xd9bcc9 : 0xb8899e),
      1
    );
  }

  // Dark purple juniper berries (LOD0 full scatter; omitted in LOD1 for clear vertex reduction)
  if (!isLod1) {
    const berries = [
      [cx - 9, 16, cz - 1],
      [cx - 4, 16, cz - 5],
      [cx + 3, 16, cz - 9],
      [cx + 9, 16, cz - 6],
      [cx + 11, 16, cz + 2],
      [cx + 6, 16, cz + 7],
      [cx - 1, 16, cz + 7],
      [cx - 8, 16, cz + 7],
      [cx - 13, 16, cz + 2],
      [cx + 2, 16, cz + 3],
      [cx - 3, 16, cz - 2],
      [cx + 7, 16, cz - 2],
    ];
    for (const [jx, jy, jz] of berries) {
      g.set(jx, jy, jz, 0x35224a, 1);
      g.set(jx + 1, jy, jz, 0x4b3566, 1);
      g.set(jx, jy + 1, jz, 0x6a5585, 1);
    }
  }

  // Fresh bay leaf sprigs crowning the stew
  const bayLeaves = [
    { x: cx - 2, y: 17, z: cz + 1, dx: 1, dz: -0.5 },
    { x: cx + 4, y: 17, z: cz - 2, dx: 0.7, dz: 0.8 },
  ];
  for (const leaf of bayLeaves) {
    for (let u = -3; u <= 3; u += 1) {
      for (let v = -1; v <= 1; v += 1) {
        if (Math.abs(u) === 3 && Math.abs(v) === 1) continue;
        const lx = Math.round(leaf.x + u * leaf.dx - v * leaf.dz);
        const lz = Math.round(leaf.z + u * leaf.dz + v * leaf.dx);
        const ly = leaf.y + (Math.abs(v) === 1 && u >= 0 ? 1 : 0);
        const col = v === 0 ? 0x8ca660 : (u + v) % 2 === 0 ? 0x486b2b : 0x5f853c;
        g.set(lx, ly, lz, col, 1);
      }
    }
  }

  // Fresh woody thyme sprigs arching across the medallions
  const thymeSprigs = [
    [
      [cx - 9, 17, cz + 2],
      [cx - 5, 18, cz],
      [cx - 1, 18.5, cz - 2],
      [cx + 3, 18, cz - 4],
    ],
    [
      [cx + 9, 17, cz + 4],
      [cx + 5, 18, cz + 3],
      [cx + 1, 18.2, cz + 4],
      [cx - 3, 17.5, cz + 6],
    ],
  ];
  for (let si = 0; si < thymeSprigs.length; si += 1) {
    const pts = thymeSprigs[si];
    strand(g, pts, 0x6b4b32, 0, 1);
    if (!isLod1) {
      for (let i = 0; i < pts.length; i += 1) {
        const [tx, ty, tz] = pts[i];
        const rx = Math.round(tx);
        const ry = Math.round(ty);
        const rz = Math.round(tz);
        g.set(rx + 1, ry + 1, rz, 0x4b8030, 1);
        g.set(rx - 1, ry + 1, rz + 1, 0x649c44, 1);
        g.set(rx, ry + 1, rz - 1, 0x3b6b24, 1);
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(58, 24, 50, VS);
  const cx = 29;
  const cz = 25;

  buildOvalCocotte(g, isLod1, cx, cz);
  buildVenisonStew(g, isLod1, cx, cz);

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
