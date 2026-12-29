/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/cul_p2_pan_seared_river_trout.js
 * Pan-Seared River Trout: elongated oval celadon-rimmed porcelain fish platter grounded
 * at gy = 0; whole pan-seared golden-crusted river trout with silvery-bronze speckled skin,
 * crisped dorsal and forked tail fins, lemon slices tucked along the body, toasted almond
 * slivers, brown-butter caper sauce sheen, blanched green beans, and fresh dill fronds.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_feast_pan_seared_river_trout';

export const spec = Object.freeze({
  id: entryId,
  name: '香煎溪流鳟鱼',
  category: 'small_prop',
  subCategory: 'culinary_feast',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.054 }),
  serving: Object.freeze({ portions: 1, style: 'single_plate' }),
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
        sizeM: Object.freeze([0.40, 0.09, 0.24]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.40, 0.09, 0.24]),
      }),
    ]),
  }),
});

const VS = 0.006;

function hash01(x, y, z, seed = 53) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 1274126177) ^ (seed * 2654435761)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function buildFishPlatter(g, cx, cz) {
  const bisque = paint('plaster', 0xded9cc);
  const porcelain = paint('glaze', 0xf3f0e8);
  const celadon = paint('glaze', 0x87b8a3);
  const deepCeladon = 0x5c8f7a;

  const layers = [
    [0, 22.5, 11.5],
    [1, 24.0, 12.5],
    [2, 27.5, 14.5],
    [3, 30.4, 16.6],
    [4, 32.0, 18.0],
    [5, 32.6, 18.4],
  ];

  for (const [y, rx, rz] of layers) {
    const x0 = Math.floor(cx - rx);
    const x1 = Math.ceil(cx + rx);
    const z0 = Math.floor(cz - rz);
    const z1 = Math.ceil(cz + rz);
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const d = Math.hypot((x - cx) / rx, (z - cz) / rz);
        if (d > 1.0) continue;

        // Strictly flat grounded porcelain foot base at gy = 0..1
        if (y <= 1) {
          g.set(x, y, z, bisque(x, y, z), 1);
          continue;
        }

        // Recessed serving well above y = 3
        if (y >= 4) {
          const wellD = Math.hypot((x - cx) / 24.8, (z - cz) / 12.4);
          if (wellD <= 1.0) continue;
        }

        // Celadon glazed rim band on outer margin
        if (y >= 4 && d >= 0.80) {
          const col = d < 0.84 ? deepCeladon : d > 0.96 ? 0xf5f2ea : celadon(x, y, z);
          g.set(x, y, z, col, 'glaze');
        } else {
          g.set(x, y, z, porcelain(x, y, z), 'glaze');
        }
      }
    }
  }
}

function buildBrownButterSauce(g, cx, cz) {
  // Glossy noisette brown-butter sauce sheen pooled in the serving well (y = 3)
  for (let z = cz - 11; z <= cz + 11; z += 1) {
    for (let x = cx - 23; x <= cx + 23; x += 1) {
      const ang = Math.atan2(z - cz, x - cx);
      const wobble = Math.sin(ang * 4) * 0.05 + Math.cos(ang * 3) * 0.04;
      const d = Math.hypot((x - cx) / 21.5, (z - cz) / 10.2);
      if (d > 1.0 + wobble) continue;
      const h = hash01(x, 3, z, 29);
      let col = 0xbd822c;
      if (d > 0.88) col = 0xdba548;
      else if (h > 0.86) col = 0x73441a;
      else if (h > 0.55) col = 0xcf9438;
      else if (h < 0.22) col = 0xa36a1f;
      g.set(x, 3, z, col, 'glaze');
    }
  }
}

function buildGreenBeans(g) {
  // Crisp bundle of blanched green beans resting along the front-belly side of the platter
  const beans = [
    [[18, 4.2, 26], [28, 4.5, 27], [38, 4.3, 27.5]],
    [[20, 4.5, 27.5], [31, 4.8, 28.5], [42, 4.5, 28.5]],
    [[23, 4.8, 25.5], [34, 5.2, 26.5], [45, 4.8, 26.8]],
    [[17, 4.2, 28.5], [27, 4.5, 29.5], [37, 4.3, 29.8]],
    [[26, 5.1, 27.2], [37, 5.4, 28.2], [48, 4.8, 28.0]],
    [[22, 4.4, 29.5], [33, 4.7, 30.2], [44, 4.4, 29.6]],
  ];
  for (let i = 0; i < beans.length; i += 1) {
    strand(
      g,
      beans[i],
      (x, y, z) => {
        const h = hash01(x, y, z, 71 + i * 3);
        if (x <= 19 || x >= 46) return 0x99c267;
        return h > 0.55 ? 0x5ea33e : h > 0.25 ? 0x4b8a2f : 0x3a7022;
      },
      0.65,
      'foliage'
    );
  }
}

function buildRiverTrout(g, isLod1) {
  // Whole pan-seared river trout curved gently across the platter (head at -X, tail at +X)
  // Peak y ~ 10 (0.060m, foodSurfaceY = 0.054m)
  const skinColor = (x, y, z, t, dx, dy, dz) => {
    const h = hash01(x, y, z, 43);
    // Gill plate arc near head
    if (t > 0.14 && t < 0.19 && dy > -0.2) {
      return 0x4f351e;
    }
    // Three diagonal pan-sear scoring slashes revealing tender flaky ivory flesh
    const slash =
      t > 0.25 &&
      t < 0.72 &&
      dy > 0.35 &&
      (Math.abs(x - 24 - (z - 18) * 0.6) < 0.65 ||
        Math.abs(x - 32 - (z - 18) * 0.6) < 0.65 ||
        Math.abs(x - 40 - (z - 18) * 0.6) < 0.65);
    if (slash) {
      return h > 0.45 ? 0xf2e3c8 : 0xe3cca4;
    }
    // Dorsal side: bronze-olive seared skin with classic river-trout speckles
    if (dz < -0.25) {
      if (h > 0.82) return 0x2e2116;
      return h > 0.45 ? 0x6b4d2c : 0x573d22;
    }
    // Mid-flank: golden-crusted seared amber with silvery-bronze & subtle rosy trout stripe
    if (dz <= 0.35) {
      if (Math.abs(dz) < 0.18 && h > 0.62) return 0xc78974;
      if (dy > 0.55 && h > 0.55) return 0xc48233;
      if (h > 0.78) return 0xb8af9e;
      return h > 0.4 ? 0xb07530 : 0x998f7d;
    }
    // Belly: golden-seared silver-ivory
    return h > 0.5 ? 0xd9cba6 : 0xc4b185;
  };

  g.sculptTaperedSpine(
    [
      { x: 11.5, y: 6.0, z: 19.6, rx: 2.3, ry: 2.0, rz: 2.2 },
      { x: 16.0, y: 6.6, z: 18.9, rx: 3.6, ry: 2.7, rz: 3.7 },
      { x: 23.0, y: 7.0, z: 18.0, rx: 4.6, ry: 3.1, rz: 5.0 },
      { x: 31.5, y: 7.1, z: 17.6, rx: 5.0, ry: 3.2, rz: 5.3 },
      { x: 39.5, y: 6.8, z: 18.2, rx: 4.4, ry: 2.9, rz: 4.5 },
      { x: 46.5, y: 6.1, z: 19.3, rx: 3.3, ry: 2.1, rz: 2.9 },
      { x: 51.5, y: 5.5, z: 20.3, rx: 2.1, ry: 1.5, rz: 1.8 },
    ],
    {
      stepsPerSeg: 14,
      matKey: 'scale',
      colorFn: skinColor,
    }
  );

  // Subtle glossy butter-baste highlight spots on upper golden crust
  for (const bx of [21, 28, 36, 43]) {
    g.ellipsoid(bx, 9.6, 18.0, 1.4, 0.55, 1.2, 0xd4963c, 'glaze');
  }

  // Roasted trout eye & mouth crease on head
  g.ellipsoid(14.5, 8.2, 18.5, 1.1, 0.8, 1.1, 0xd9d0bc, 'plaster');
  g.set(14, 9, 18, 0x29221d, 'glaze');

  // Crisped forked tail fin (x = 51..58, z = 15..25)
  for (let u = 0; u <= 7; u += 1) {
    const spread = 1.6 + u * 0.65;
    for (let dz = -Math.ceil(spread); dz <= Math.ceil(spread); dz += 1) {
      const adz = Math.abs(dz);
      if (adz > spread) continue;
      // Fork cutout in the center of the tail
      if (u >= 3 && adz < (u - 2) * 0.72) continue;
      const tx = 51 + u;
      const tz = Math.round(20.3 + dz);
      const ty = u >= 5 ? 5 : 4;
      const isRay = Math.round(adz) % 2 === 0;
      const col = u >= 6 ? 0x4a2912 : isRay ? 0x8f5824 : 0xb37432;
      g.set(tx, ty, tz, col, 'scale');
      if (u <= 4) g.set(tx, ty + 1, tz, col, 'scale');
    }
  }

  // Crisped dorsal fin along back edge (x = 26..37, z = 11..14)
  for (let u = 0; u <= 11; u += 1) {
    const depth = Math.max(1, Math.round(3.2 * Math.sin((u / 11) * Math.PI)));
    for (let v = 0; v <= depth; v += 1) {
      const fx = 26 + u;
      const fz = 13 - v;
      const col = v === depth ? 0x4d2c14 : u % 2 === 0 ? 0x8a5422 : 0xa86b2e;
      g.set(fx, 5, fz, col, 'scale');
      if (v <= 1) g.set(fx, 6, fz, col, 'scale');
    }
  }

  // Crisped pectoral fin resting on lower flank (x = 18..24, z = 22..25)
  for (let u = 0; u <= 5; u += 1) {
    for (let v = 0; v <= 2; v += 1) {
      if (u === 5 && v === 2) continue;
      g.set(19 + u, 5 + (v === 0 ? 1 : 0), 22 + v, u >= 4 ? 0x543016 : 0xa86e32, 'scale');
    }
  }

  // Lemon half-slices tucked along the seared body
  const lemons = [
    { cx: 23, cy: 9, cz: 19 },
    { cx: 32, cy: 9, cz: 18 },
    { cx: 41, cy: 8, cz: 19 },
  ];
  for (const lm of lemons) {
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (d > 2.4 || dz < -0.5) continue;
        let col = 0xfae678;
        if (d >= 2.0) col = 0xf0c724;
        else if (d >= 1.55) col = 0xf7f4e4;
        else if (dx === 0 || dz === 0) col = 0xedd048;
        g.set(lm.cx + dx, lm.cy + 1, lm.cz + dz, col, 1);
        g.set(lm.cx + dx, lm.cy + 2, lm.cz + dz, col, 1);
      }
    }
  }

  // Toasted almond slivers scattered on the trout crust (simplified in LOD1)
  const almonds = isLod1
    ? [
        [20, 10, 17],
        [29, 10, 16],
        [37, 10, 17],
      ]
    : [
        [19, 10, 17],
        [22, 10, 15],
        [26, 11, 17],
        [29, 11, 16],
        [34, 11, 17],
        [37, 10, 16],
        [42, 10, 18],
        [45, 9, 19],
        [27, 10, 20],
        [35, 10, 20],
      ];
  for (let i = 0; i < almonds.length; i += 1) {
    const [ax, ay, az] = almonds[i];
    const dir = i % 2 === 0 ? 1 : -1;
    g.set(ax, ay, az, 0xf2e2be, 1);
    g.set(ax + 1, ay, az + dir, 0xdba960, 1);
    if (!isLod1) {
      g.set(ax + 2, ay, az + dir, 0x8f5926, 1);
    }
  }

  // Pickled olive-green capers in the brown-butter sauce & on the trout (LOD0 only)
  if (!isLod1) {
    const capers = [
      [17, 4, 14],
      [22, 4, 12],
      [29, 4, 11],
      [38, 4, 12],
      [45, 4, 14],
      [50, 4, 16],
      [25, 11, 18],
      [33, 11, 16],
      [39, 10, 17],
      [20, 4, 24],
      [44, 4, 25],
      [49, 4, 24],
    ];
    for (const [kx, ky, kz] of capers) {
      g.set(kx, ky, kz, 0x425725, 1);
      g.set(kx + 1, ky, kz, 0x5b7335, 1);
    }
  }

  // Fresh feathery dill fronds garnished near head, back, and tail
  const dillStems = [
    [[14, 5, 14], [18, 5.5, 12], [22, 5.5, 11]],
    [[35, 10.5, 16], [39, 10.5, 15], [43, 9.5, 14]],
    [[47, 5, 25], [51, 5.2, 24], [54, 5, 26]],
  ];
  for (const stem of dillStems) {
    strand(g, stem, 0x3b872a, 0, 1);
    if (!isLod1) {
      for (const [dx, dy, dz] of stem) {
        const rx = Math.round(dx);
        const ry = Math.round(dy);
        const rz = Math.round(dz);
        g.set(rx + 1, ry + 1, rz - 1, 0x55a840, 1);
        g.set(rx - 1, ry + 1, rz + 1, 0x459433, 1);
        g.set(rx, ry + 1, rz + 1, 0x2e6e21, 1);
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(68, 16, 40, VS);
  g.materialKeys = ['glaze'];
  g._matIndexByKey = new Map([['glaze', 1]]);
  const cx = 34;
  const cz = 20;

  buildFishPlatter(g, cx, cz);
  buildBrownButterSauce(g, cx, cz);
  buildGreenBeans(g);
  buildRiverTrout(g, isLod1);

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
