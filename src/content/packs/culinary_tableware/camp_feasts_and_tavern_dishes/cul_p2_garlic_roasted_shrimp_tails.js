/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/cul_p2_garlic_roasted_shrimp_tails.js
 * Session 4 Phase 2 Wave P2C05 (seat neon04):
 * Glazed terracotta-red and cream shallow ceramic tapas casserole dish with twin
 * ear handles, glistening golden garlic-butter pool, six plump butterfly-split
 * coral-orange roasted jumbo shrimp tails with bright red tail fans, golden minced
 * roasted garlic crumbs, sliced red chili rings, chopped green parsley, and two
 * fresh lemon wedges resting on the side.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_feast_garlic_roasted_shrimp_tails';

export const spec = Object.freeze({
  id: entryId,
  name: '蒜香烤虾尾',
  category: 'small_prop',
  subCategory: 'culinary_feast',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.06 }),
  serving: Object.freeze({ portions: 2, style: 'shared_plate' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['plate', 'roast_platter', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.10, 0.28]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.10, 0.28]),
      }),
    ]),
  }),
});

const VS = 0.006;

function hash2D(x, z, seed) {
  let h = ((x * 374761393) ^ (z * 668265263) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function stampTapasCasseroleDish(g, cx, cz, pal) {
  // Grounded unglazed terracotta foot at gy = 0 (strictly flat, bufMinY = 0)
  lathe(
    g,
    cx,
    cz,
    [
      [0, 18.2],
      [1, 19.4],
      [2, 20.2],
    ],
    pal.terracottaFoot,
    'stone'
  );

  // Shallow oval-round glazed terracotta-red exterior walls (y = 1..9)
  for (let y = 1; y <= 9; y += 1) {
    const t = (y - 1) / 8;
    const rx = 19.2 + t * 2.4;
    const rz = 18.0 + t * 2.2;
    const outerCol = y === 9 ? pal.creamRim : y === 1 ? pal.terracottaFoot : pal.terracottaRed;
    g.ellipsoid(cx, y, cz, rx, 0.55, rz, outerCol, y === 1 ? 'stone' : 'glaze');
  }

  // Hollow interior with warm cream glazed floor and inner walls (y = 3..9)
  for (let y = 3; y <= 9; y += 1) {
    const t = (y - 3) / 6;
    const irx = 16.8 + t * 2.0;
    const irz = 15.6 + t * 1.9;
    for (let z = 2; z <= 45; z += 1) {
      for (let x = 3; x <= 52; x += 1) {
        const nx = (x - cx) / irx;
        const nz = (z - cz) / irz;
        const r2 = nx * nx + nz * nz;
        if (y === 3 && r2 <= 1.0) {
          g.set(x, y, z, pal.creamGlaze(x, y, z), 'glaze');
        } else if (y >= 4 && r2 <= 1.0) {
          // Cream glazed inner wall liner just inside the terracotta outer wall
          if (r2 > 0.86) {
            g.set(x, y, z, pal.creamGlaze(x, y, z), 'glaze');
          } else {
            g.clear(x, y, z);
          }
        }
      }
    }
  }

  // Twin stout terracotta ear handles on left (-X) and right (+X)
  for (const side of [-1, 1]) {
    const hxIn = cx + side * 20.5;
    const hxOut = cx + side * 24.4;
    strand(
      g,
      [
        [hxIn, 8, cz - 3.6],
        [hxOut, 8.2, cz - 3.0],
        [hxOut + side * 0.5, 8.4, cz],
        [hxOut, 8.2, cz + 3.0],
        [hxIn, 8, cz + 3.6],
      ],
      pal.terracottaRed,
      1.15,
      'glaze'
    );
    // Subtle dark terracotta underside bevel on ear handles
    strand(
      g,
      [
        [hxIn, 6.8, cz - 3.2],
        [hxOut, 7.0, cz],
        [hxIn, 6.8, cz + 3.2],
      ],
      pal.terracottaDark,
      0.85,
      'glaze'
    );
  }
}

function stampGarlicButterPool(g, cx, cz, pal, isLod1) {
  // Glistening golden garlic-butter pool filling dish interior (y = 4..7)
  for (let y = 4; y <= 7; y += 1) {
    const t = (y - 3) / 6;
    const rx = (16.8 + t * 2.0) * 0.93;
    const rz = (15.6 + t * 1.9) * 0.93;
    for (let z = 5; z <= 42; z += 1) {
      for (let x = 6; x <= 49; x += 1) {
        const nx = (x - cx) / rx;
        const nz = (z - cz) / rz;
        const r2 = nx * nx + nz * nz;
        if (r2 > 1.0) continue;
        const col = y < 7
          ? pal.butterDeep
          : r2 > 0.72
            ? pal.butterDeep
            : r2 < 0.35
              ? pal.butterSheen
              : pal.butterGold;
        g.set(x, y, z, col(x, y, z), 'glaze');
      }
    }
  }

  // LOD0 only: golden minced garlic crumbs & micro parsley flecks suspended in butter
  if (!isLod1) {
    for (let z = 9; z <= 38; z += 1) {
      for (let x = 10; x <= 45; x += 1) {
        const nx = (x - cx) / 16.5;
        const nz = (z - cz) / 15.2;
        if (nx * nx + nz * nz > 0.88) continue;
        const h = hash2D(x, z, 53);
        if (h > 0.945) {
          g.set(x, 7, z, pal.garlicGold(x, 7, z), 'plaster');
        } else if (h > 0.915 && h <= 0.935) {
          g.set(x, 7, z, pal.parsleyBright(x, 7, z), 'foliage');
        }
      }
    }
  }
}

function stampButterflyShrimpTail(g, anchorX, anchorZ, heading, pal, isLod1) {
  // Curled C-shaped plump butterfly-split jumbo shrimp tail rising from butter pool (y = 7..11)
  const steps = 16;
  const arcRadius = 4.6;

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps; // 0 = plump butterfly-split collar, 1 = narrow tail peduncle
    const theta = heading + t * 2.15;
    const rCurve = arcRadius * (1.0 - t * 0.12);
    const px = anchorX + Math.cos(theta) * rCurve;
    const pz = anchorZ + Math.sin(theta) * rCurve;
    const py = 7.6 + Math.sin(t * Math.PI) * 1.9 + t * 1.4;

    // Cross-section tapers smoothly from plump torso to tail base
    const bodyR = 2.65 * (1.0 - t * 0.58) + 0.55;
    const ry = bodyR * 0.88;

    const x0 = Math.floor(px - bodyR - 1);
    const x1 = Math.ceil(px + bodyR + 1);
    const y0 = Math.floor(py - ry - 1);
    const y1 = Math.ceil(py + ry + 1);
    const z0 = Math.floor(pz - bodyR - 1);
    const z1 = Math.ceil(pz + bodyR + 1);

    // Banding stripes along the curved coral-orange shrimp segments
    const isBand = (i % 3 === 0) && t > 0.12 && t < 0.88;

    for (let y = y0; y <= y1; y += 1) {
      if (y < 6 || y > 13) continue;
      for (let z = z0; z <= z1; z += 1) {
        for (let x = x0; x <= x1; x += 1) {
          const dx = x - px;
          const dy = (y - py) / Math.max(0.6, ry);
          const dz = z - pz;
          const dHoriz = Math.hypot(dx, dz) / Math.max(0.6, bodyR);
          const d2 = dHoriz * dHoriz + dy * dy;
          if (d2 > 1.0) continue;

          // Butterfly-split creamy flesh groove along the upper dorsal crest of the plump section
          const inSplitCrest = t < 0.68 && dy > 0.35 && dHoriz < 0.55;
          let col = pal.shrimpCoral;
          if (inSplitCrest) {
            col = dy > 0.68 ? pal.shrimpFlesh : pal.shrimpPeach;
          } else if (isBand) {
            col = pal.shrimpDeep;
          } else if (dy > 0.55 && t > 0.35 && t < 0.78 && i % 4 === 1) {
            col = pal.shrimpChar;
          } else if (dy < -0.3) {
            col = pal.shrimpPeach;
          }

          g.set(x, y, z, col(x, y, z), 'scale');
        }
      }
    }

    // Garlic crumb & parsley garnish nestled in the butterfly-split dorsal crease (LOD0 only)
    if (!isLod1 && i === 4) {
      g.set(Math.round(px), Math.round(py + ry), Math.round(pz), pal.garlicToast(px, py, pz), 'plaster');
    } else if (!isLod1 && i === 7) {
      g.set(Math.round(px), Math.round(py + ry), Math.round(pz), pal.parsleyGreen(px, py, pz), 'foliage');
    }
  }

  // Bright crimson-red flared twin tail fan curving upward at t = 1
  const endTheta = heading + 2.15;
  const tx = anchorX + Math.cos(endTheta) * (arcRadius * 0.88);
  const tz = anchorZ + Math.sin(endTheta) * (arcRadius * 0.88);
  const ty = 9.2;
  // Tangent direction at tail end
  const tanX = -Math.sin(endTheta);
  const tanZ = Math.cos(endTheta);
  const perpX = Math.cos(endTheta);
  const perpZ = Math.sin(endTheta);

  for (const wing of [-1, 1]) {
    strand(
      g,
      [
        [tx, ty, tz],
        [tx + tanX * 1.8 + perpX * wing * 1.2, ty + 1.4, tz + tanZ * 1.8 + perpZ * wing * 1.2],
        [tx + tanX * 3.0 + perpX * wing * 2.1, ty + 2.2, tz + tanZ * 3.0 + perpZ * wing * 2.1],
      ],
      wing > 0 ? pal.tailBright : pal.tailRed,
      0.65,
      'scale'
    );
  }
}

function stampChiliRing(g, cx, cy, cz, pal) {
  for (let dz = -2; dz <= 2; dz += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d >= 1.1 && d <= 2.2) {
        g.set(cx + dx, cy, cz + dz, pal.chiliRed(cx + dx, cy, cz + dz), 'glaze');
      } else if (d < 0.7) {
        g.set(cx + dx, cy, cz + dz, pal.chiliSeed(cx + dx, cy, cz + dz), 'plaster');
      }
    }
  }
}

function stampLemonWedge(g, cx, yBase, cz, angle, pal) {
  const ca = Math.cos(angle);
  const sa = Math.sin(angle);
  for (let dy = 0; dy <= 4; dy += 1) {
    const halfLen = Math.max(1, 4 - Math.floor(dy * 0.65));
    const col = dy === 0 ? pal.lemonRind : dy === 1 ? pal.lemonPith : pal.lemonPulp;
    strand(
      g,
      [
        [cx - ca * halfLen, yBase + dy, cz - sa * halfLen],
        [cx + ca * halfLen, yBase + dy, cz + sa * halfLen],
      ],
      col,
      dy <= 1 ? 1.1 : 0.75,
      dy === 0 ? 'foliage' : dy === 1 ? 'plaster' : 'glaze'
    );
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(56, 18, 48, VS);
  g.materialKeys = ['glaze'];
  g._matIndexByKey = new Map([['glaze', 1]]);

  const pal = {
    terracottaFoot: paint('ashlar', 0x995335),
    terracottaRed: paint('glaze', 0xb83c24),
    terracottaDark: paint('glaze', 0x822515),
    creamGlaze: paint('glaze', 0xf2e7d0),
    creamRim: paint('glaze', 0xe6d4b3),
    butterDeep: paint('glaze', 0xc98a18),
    butterGold: paint('glaze', 0xe8b52c),
    butterSheen: paint('glaze', 0xf7d86a),
    shrimpCoral: paint('glaze', 0xf06b37),
    shrimpDeep: paint('glaze', 0xd6431e),
    shrimpPeach: paint('glaze', 0xf7a474),
    shrimpFlesh: paint('plaster', 0xfcf2e1),
    shrimpChar: paint('ashlar', 0x4f2314),
    tailRed: paint('glaze', 0xd62d1e),
    tailBright: paint('glaze', 0xf24b33),
    garlicGold: paint('glaze', 0xe6ba5c),
    garlicToast: paint('glaze', 0xb57b24),
    chiliRed: paint('glaze', 0xcf1e1a),
    chiliSeed: paint('plaster', 0xf5d678),
    parsleyGreen: paint('silk', 0x2d7d2e),
    parsleyBright: paint('silk', 0x4ca83e),
    lemonRind: paint('glaze', 0xe8bf22),
    lemonPith: paint('plaster', 0xf7f2df),
    lemonPulp: paint('glaze', 0xf6de52),
  };

  const cx = 27.5;
  const cz = 23.5;

  // 1. Grounded glazed terracotta-red & cream tapas casserole dish with twin ear handles
  stampTapasCasseroleDish(g, cx, cz, pal);

  // 2. Glistening golden garlic-butter pool
  stampGarlicButterPool(g, cx, cz, pal, isLod1);

  // 3. Six plump butterfly-split coral-orange roasted jumbo shrimp tails with red tail fans
  const shrimpLayout = [
    { x: cx - 7.5, z: cz - 6.5, h: 0.45 },
    { x: cx + 2.5, z: cz - 7.5, h: 1.35 },
    { x: cx + 9.2, z: cz - 1.5, h: 2.35 },
    { x: cx - 9.2, z: cz + 2.2, h: 5.45 },
    { x: cx - 1.5, z: cz + 7.2, h: 4.35 },
    { x: cx - 0.5, z: cz - 0.2, h: 2.90 },
  ];
  for (const s of shrimpLayout) {
    stampButterflyShrimpTail(g, s.x, s.z, s.h, pal, isLod1);
  }

  // 4. Sliced red chili rings scattered in the garlic butter
  const chiliCoords = [
    [22, 8, 22],
    [32, 8, 17],
    [18, 8, 28],
    [30, 8, 29],
    [26, 8, 13],
  ];
  for (const [rx, ry, rz] of chiliCoords) {
    stampChiliRing(g, rx, ry, rz, pal);
  }

  // 5. Coarse chopped green parsley clusters & toasted garlic crumbs (simplified in LOD1)
  const herbClusters = isLod1
    ? [[25, 8, 23], [29, 8, 21], [21, 8, 26]]
    : [[25, 8, 23], [29, 8, 21], [21, 8, 26], [33, 8, 25], [24, 8, 17], [28, 8, 32], [16, 8, 20]];
  for (const [hx, hy, hz] of herbClusters) {
    g.set(hx, hy, hz, pal.parsleyGreen(hx, hy, hz), 'foliage');
    if (!isLod1) {
      g.set(hx + 1, hy, hz, pal.parsleyBright(hx + 1, hy, hz), 'foliage');
      g.set(hx, hy, hz + 1, pal.garlicGold(hx, hy, hz + 1), 'plaster');
    }
  }

  // 6. Two fresh lemon wedges tucked on the front-right side of the dish
  stampLemonWedge(g, 37.5, 7, 29.5, 0.72, pal);
  stampLemonWedge(g, 40.5, 7, 23.0, 1.48, pal);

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
