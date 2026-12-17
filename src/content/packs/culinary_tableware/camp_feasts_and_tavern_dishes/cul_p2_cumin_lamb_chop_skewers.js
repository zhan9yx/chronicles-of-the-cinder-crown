/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/cul_p2_cumin_lamb_chop_skewers.js
 * Cumin Lamb Chop Skewers: rectangular hammered-copper and brass-rimmed bazaar tray
 * grounded at gy = 0, lined with blistered flatbread; four flat forged-iron skewers
 * with looped handles threaded with charred lamb-chop chunks, glistening golden fat
 * cubes, red bell pepper squares, and purple onion petals dusted with cumin and chili;
 * accompanied by a turquoise-glazed ceramic yogurt-herb dip bowl and fresh lime wedges.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_feast_cumin_lamb_chop_skewers';

export const spec = Object.freeze({
  id: entryId,
  name: '孜然羊排肉串',
  category: 'small_prop',
  subCategory: 'culinary_feast',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.066 }),
  serving: Object.freeze({ portions: 2, style: 'shared_platter' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['roast_platter', 'plate', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.42, 0.10, 0.28]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.42, 0.10, 0.28]),
      }),
    ]),
  }),
});

const VS = 0.006;

function hash01(x, y, z, seed = 37) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 1274126177) ^ (seed * 2654435761)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function buildCopperTray(g, isLod1) {
  const copper = paint('metal', 0xb35d34);
  const darkCopper = paint('metal', 0x944825);
  const brass = paint('metal', 0xcf9f44);
  const brightBrass = 0xe8c36b;

  // Strictly flat grounded hammered-copper tray base at gy = 0..2 (bufMinY = 0)
  g.box(3, 0, 4, 66, 2, 43, copper, 'hammered_copper');

  // Subtle recessed hammered copper interior field on y = 2
  g.box(5, 2, 6, 64, 2, 41, darkCopper, 'hammered_copper');

  // Raised hammered-brass bazaar rim (y = 2..5)
  g.box(2, 2, 3, 67, 5, 4, brass, 'hammered_copper');
  g.box(2, 2, 43, 67, 5, 44, brass, 'hammered_copper');
  g.box(2, 2, 3, 3, 5, 44, brass, 'hammered_copper');
  g.box(66, 2, 3, 67, 5, 44, brass, 'hammered_copper');

  // Corner brass bosses
  const corners = [
    [2, 4, 3, 5],
    [65, 67, 3, 5],
    [2, 4, 42, 44],
    [65, 67, 42, 44],
  ];
  for (const [x0, x1, z0, z1] of corners) {
    g.box(x0, 5, z0, x1, 5, z1, brightBrass, 'hammered_copper');
  }

  // Fine chased rim studs (LOD0 only)
  if (!isLod1) {
    for (let x = 8; x <= 61; x += 5) {
      g.set(x, 6, 3, brightBrass, 'hammered_copper');
      g.set(x, 6, 44, brightBrass, 'hammered_copper');
    }
    for (let z = 9; z <= 38; z += 5) {
      g.set(2, 6, z, brightBrass, 'hammered_copper');
      g.set(67, 6, z, brightBrass, 'hammered_copper');
    }
  }
}

function buildFlatbreadLiner(g, isLod1) {
  const cx = 29;
  const cz = 24;
  const rx = 22.0;
  const rz = 16.5;

  for (let z = 6; z <= 41; z += 1) {
    for (let x = 6; x <= 52; x += 1) {
      const ang = Math.atan2(z - cz, x - cx);
      const wobble = Math.sin(ang * 5) * 0.05 + Math.cos(ang * 3) * 0.04;
      const d = Math.hypot((x - cx) / rx, (z - cz) / rz);
      if (d > 1.0 + wobble) continue;

      const h = hash01(x, 3, z, 19);
      const isCrust = d > 0.86;
      let col = isCrust ? 0xbd813b : 0xdfa95f;
      if (!isCrust && h > 0.84) col = 0x5c361c;
      else if (!isCrust && h < 0.24) col = 0xe8be78;
      g.set(x, 3, z, col, 1);

      if (isCrust || h > 0.72) {
        g.set(x, 4, z, isCrust ? 0xc98f46 : h > 0.9 ? 0x4f2c15 : 0xe6b86e, 1);
      }

      // Toasted sesame and nigella seeds (LOD0 only)
      if (!isLod1 && !isCrust && h > 0.91 && h < 0.96) {
        g.set(x, 4, z, h > 0.935 ? 0xf5e8c8 : 0x2c221c, 1);
      }
    }
  }
}

function buildLambSkewers(g, isLod1) {
  const iron = paint('metal', 0x383b45);
  const brightIron = 0x585d6b;

  const skewers = [
    { z: 11, xOff: 0, yBase: 7 },
    { z: 19, xOff: 2, yBase: 7 },
    { z: 27, xOff: -1, yBase: 7 },
    { z: 35, xOff: 1, yBase: 7 },
  ];

  for (let si = 0; si < skewers.length; si += 1) {
    const { z, xOff, yBase } = skewers[si];
    const xStart = 11 + xOff;
    const xTip = 51 + xOff;

    // Flat forged-iron skewer blade
    g.box(xStart, yBase, z, xTip, yBase, z + 1, iron, 'hammered_copper');
    g.set(xTip + 1, yBase, z, brightIron, 'hammered_copper');
    g.set(xTip + 2, yBase, z, brightIron, 'hammered_copper');

    // Looped forged-iron handle extending past left rim
    const hx = xStart - 1;
    strand(
      g,
      [
        [hx, yBase, z],
        [hx - 3, yBase + 1, z - 1],
        [hx - 6, yBase + 2, z],
        [hx - 6, yBase + 2, z + 1],
        [hx - 3, yBase + 1, z + 2],
        [hx, yBase, z + 1],
      ],
      iron,
      0.55,
      'hammered_copper'
    );

    // Alternating morsels along the skewer:
    // lamb -> fat -> pepper -> lamb -> onion -> lamb -> fat -> pepper -> lamb
    const sequence = [
      { kind: 'lamb', dx: 4 },
      { kind: 'fat', dx: 9 },
      { kind: 'pepper', dx: 12 },
      { kind: 'lamb', dx: 16 },
      { kind: 'onion', dx: 21 },
      { kind: 'lamb', dx: 25 },
      { kind: 'fat', dx: 30 },
      { kind: 'pepper', dx: 33 },
      { kind: 'lamb', dx: 37 },
    ];

    for (let mi = 0; mi < sequence.length; mi += 1) {
      const item = sequence[mi];
      const mx = xStart + item.dx;
      const my = yBase + 0.8 + ((si + mi) % 2) * 0.35;
      const mz = z + 0.5;

      if (item.kind === 'lamb') {
        g.ellipsoid(
          mx,
          my,
          mz,
          2.6,
          2.5,
          2.6,
          (x, y, zc) => {
            const h = hash01(x, y, zc, 47 + si * 7 + mi);
            if (y >= 10 && h > 0.45) return 0x3d190e;
            if (h > 0.72) return 0x944622;
            if (h > 0.35) return 0x783419;
            return 0x5c2512;
          },
          1
        );
      } else if (item.kind === 'fat') {
        g.ellipsoid(
          mx,
          my,
          mz,
          1.7,
          2.0,
          2.0,
          (x, y, zc) => {
            const h = hash01(x, y, zc, 61 + mi);
            if (y >= 10 && h > 0.6) return 0xc27b29;
            return h > 0.45 ? 0xf0c264 : 0xe0a240;
          },
          'glazed_ceramic'
        );
      } else if (item.kind === 'pepper') {
        g.box(
          mx - 1,
          Math.round(my - 2),
          z - 2,
          mx,
          Math.round(my + 2),
          z + 3,
          (x, y, zc) => {
            if (y >= 10 && (zc === z - 2 || zc === z + 3)) return 0x451b12;
            return (y + zc) % 2 === 0 ? 0xd93520 : 0xbd2615;
          },
          1
        );
      } else if (item.kind === 'onion') {
        g.box(
          mx - 1,
          Math.round(my - 2),
          z - 2,
          mx,
          Math.round(my + 2),
          z + 3,
          (x, y, zc) => {
            const dist = Math.abs(zc - mz);
            if (y >= 10 && dist > 1.8) return 0x3b1f17;
            if (dist > 1.6) return 0x7d3668;
            return dist > 0.8 ? 0xba7fa8 : 0xeadbe8;
          },
          1
        );
      }
    }
  }

  // Heavy dusting of ochre cumin seeds, crimson chili flakes & chopped herbs (LOD0 only)
  if (!isLod1) {
    const spicePalette = [0xc9963a, 0xdeb04e, 0xc72b16, 0xe04624, 0x43852a, 0x38190d];
    for (let z = 8; z <= 38; z += 1) {
      for (let x = 13; x <= 50; x += 1) {
        const h = hash01(x, 11, z, 127);
        if (h > 0.78) {
          for (let y = 12; y >= 8; y -= 1) {
            if (g.isSolid(x, y, z)) {
              const col = spicePalette[Math.floor(hash01(x, y, z, 149) * spicePalette.length)];
              g.set(x, Math.min(13, y + 1), z, col, 1);
              break;
            }
          }
        }
      }
    }
  }
}

function buildYogurtDipBowl(g, isLod1) {
  const cx = 59;
  const cz = 14;
  const turquoise = paint('glaze', 0x38667a);
  const creamRim = 0xede3cf;

  // Lathed turquoise-glazed ceramic dip bowl
  lathe(
    g,
    cx,
    cz,
    [
      [3, 3.8],
      [4, 4.9],
      [6, 5.7],
      [8, 6.1],
      [9, 6.0],
    ],
    turquoise,
    'glazed_ceramic'
  );

  // Hollow interior and fill with creamy yogurt-herb sauce
  for (let y = 5; y <= 10; y += 1) {
    for (let z = cz - 6; z <= cz + 6; z += 1) {
      for (let x = cx - 6; x <= cx + 6; x += 1) {
        const r = Math.hypot(x - cx, z - cz);
        if (r <= 4.6) {
          g.clear(x, y, z);
          if (y <= 8) {
            const h = hash01(x, y, z, 163);
            let col = h > 0.45 ? 0xf6f2e8 : 0xeae3d3;
            if (y === 8) {
              if (r < 1.3) col = 0xcfb93a;
              else if (!isLod1 && h > 0.84) col = h > 0.92 ? 0x3e8528 : 0x5da341;
            }
            g.set(x, y, z, col, 'glazed_ceramic');
          }
        } else if (y === 9 && r <= 6.1) {
          g.set(x, y, z, creamRim, 'glazed_ceramic');
        }
      }
    }
  }
}

function buildLimeWedges(g) {
  const wedges = [
    { cx: 56, cz: 29, ang: 0.25 },
    { cx: 61, cz: 33, ang: 1.15 },
    { cx: 57, cz: 37, ang: -0.45 },
  ];

  for (const w of wedges) {
    const ca = Math.cos(w.ang);
    const sa = Math.sin(w.ang);
    for (let u = -3; u <= 3; u += 1) {
      const maxH = Math.floor(Math.sqrt(Math.max(0, 10 - u * u)));
      for (let h = 0; h <= maxH; h += 1) {
        for (let t = -1; t <= 1; t += 1) {
          const x = Math.round(w.cx + u * ca - t * sa);
          const z = Math.round(w.cz + u * sa + t * ca);
          const y = 3 + h;
          const dist = Math.hypot(u, h);
          let col = 0xbde052;
          if (h === 0 || dist >= 2.8) col = 0x3b7d22;
          else if (dist >= 2.2) col = 0xedf2df;
          else if (u === 0 || h === 1) col = 0xd2eb73;
          g.set(x, y, z, col, 1);
        }
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(70, 18, 48, VS);

  buildCopperTray(g, isLod1);
  buildFlatbreadLiner(g, isLod1);
  buildLambSkewers(g, isLod1);
  buildYogurtDipBowl(g, isLod1);
  buildLimeWedges(g);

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
