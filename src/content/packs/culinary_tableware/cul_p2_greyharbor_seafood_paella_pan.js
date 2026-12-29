import { grid, paint, lathe, strand, finish } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c2_dish_feast_greyharbor_seafood_paella_pan';

export const spec = Object.freeze({
  id: entryId,
  name: '灰港海鲜焖饭锅',
  category: 'small_prop',
  subCategory: 'culinary_feast',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.072 }),
  serving: Object.freeze({ portions: 4, style: 'shared_pan' }),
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
        sizeM: Object.freeze([0.42, 0.14, 0.36]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.42, 0.14, 0.36]),
      }),
    ]),
  }),
});

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(70, 26, 60, spec.voxelSizeMeters);
  g.materialKeys = ['plaster'];
  g._matIndexByKey = new Map([['plaster', 1]]);
  const cx = 35;
  const cz = 30;

  const iron = paint('metal', 0x323544);
  const brass = paint('metal', 0xc99345);
  const rice = paint('glaze', 0xe59c24);
  const socarrat = paint('glaze', 0x994a16);

  // Wide hammered-iron shallow paella pan with strictly flat grounded bottom at gy = 0
  lathe(
    g,
    cx,
    cz,
    [
      [0, 20],
      [1, 22],
      [3, 24],
      [6, 26],
      [8, 27],
      [10, 28],
    ],
    iron,
    'iron',
  );

  // Raised flared rolled rim lip around the outer perimeter
  for (let a = 0; a < 160; a++) {
    const th = (a / 160) * Math.PI * 2;
    const rx = cx + Math.cos(th) * 27.6;
    const rz = cz + Math.sin(th) * 27.6;
    g.ellipsoid(rx, 10.5, rz, 1.1, 0.9, 1.1, iron, 'iron');
  }

  // Two curved riveted loop handles on -X and +X sides with brass rivets
  for (const s of [-1, 1]) {
    const X = (dx) => cx + s * dx;
    strand(
      g,
      [
        [X(26), 8, 22],
        [X(31), 10, 21],
        [X(33), 11, 24],
        [X(34), 11, 30],
        [X(33), 11, 36],
        [X(31), 10, 39],
        [X(26), 8, 38],
      ],
      iron,
      1.15,
      'iron',
    );
    // Rivet flange pads and proud brass rivets on the outer handle mounts
    for (const z of [22, 38]) {
      g.ellipsoid(X(26.8), 8.5, z, 1.5, 1.4, 1.6, iron, 'iron');
      g.ellipsoid(X(28.0), 10.4, z, 1.35, 1.25, 1.35, brass, 'iron');
    }
  }

  // Saffron-gold glazed rice bed with toasted socarrat edge
  lathe(
    g,
    cx,
    cz,
    [
      [8, 25.5],
      [10, 25],
      [11, 22.5],
    ],
    rice,
  );

  // Toasted caramelized socarrat ring hugging the iron rim
  for (let a = 0; a < 144; a++) {
    const th = (a / 144) * Math.PI * 2;
    const rad = 23.6 + (a % 3) * 0.65;
    const sx = cx + Math.cos(th) * rad;
    const sz = cz + Math.sin(th) * rad;
    const crispColor = a % 7 === 0 ? 0x73320e : socarrat;
    g.ellipsoid(sx, 10.6, sz, 1.3, 0.85, 1.3, crispColor);
  }

  // Textured saffron rice grains and saffron threads across the rice bed
  const grainCount = isLod1 ? 56 : 210;
  for (let i = 0; i < grainCount; i++) {
    const t = i * 2.39996;
    const r = Math.sqrt(i / grainCount) * 22.2;
    const gx = cx + Math.sin(t) * r;
    const gz = cz + Math.cos(t) * r;
    const gy = r > 18.5 ? 11 : 12;
    let col = 0xffcb42;
    if (i % 13 === 0) col = 0xc93518;
    else if (i % 5 === 0) col = 0xd6841a;
    else if (i % 3 === 0) col = 0xffe596;
    g.ellipsoid(Math.round(gx), gy, Math.round(gz), i % 3 ? 1.0 : 0.75, 0.65, 1.0, col);
  }

  // 4 quadrants of Greyharbor seafood & roasted accompaniments
  for (let k = 0; k < 4; k++) {
    const a = k * (Math.PI / 2) + 0.18;
    const cosA = Math.cos(a);
    const sinA = Math.sin(a);
    const p = (u, y, v) => [cx + cosA * u - sinA * v, y, cz + sinA * u + cosA * v];

    // 1. Plump curled prawn with segmented coral-orange shell, tail fan, dark eyes & antennae
    for (let j = 0; j <= 11; j++) {
      const t = j * 0.39;
      const rad = 2.95 - j * 0.13;
      const col = j % 3 === 2 ? 0xffb782 : j % 2 === 0 ? 0xef5428 : 0xf77438;
      g.ellipsoid(...p(13.5 + 5.1 * Math.cos(t), 13.2 + Math.sin(j * 0.3) * 0.6, 5.1 * Math.sin(t)), rad, rad * 0.92, rad, col);
    }
    // Tail fan
    for (let v = -2; v <= 2; v += 2) {
      strand(g, [p(11.2, 13.2, -4.2), p(15.2, 14.2, -7.2 + v)], 0xd13a20, 0.9);
    }
    // Dark glossy eyes
    g.set(...p(19.6, 15.2, 1.1).map(Math.round), 0x221521);
    g.set(...p(19.6, 15.2, -1.0).map(Math.round), 0x221521);
    // Sweeping prawn antennae (LOD0 micro-detail)
    if (!isLod1) {
      strand(g, [p(20.0, 14.5, 0.8), p(23.0, 15.5, 3.8), p(21.5, 14.2, 7.2)], 0xb8341c, 0);
      strand(g, [p(20.0, 14.5, -0.8), p(23.2, 15.0, -3.5), p(21.0, 13.8, -6.5)], 0xb8341c, 0);
    }

    // 2. Gaping blue-black mussel with slate-blue nacre lip and bright orange meat
    for (const side of [-1, 1]) {
      for (let j = 0; j <= 7; j++) {
        const shellCol = j === 7 ? 0x5c7c96 : j >= 5 ? 0x26385a : 0x16223e;
        g.ellipsoid(
          ...p(11.2 + j * 0.42, 12.2 + j * 0.95, 13.0 + side * j * 0.56),
          4.4 - j * 0.12,
          1.1,
          1.35,
          shellCol,
        );
      }
    }
    // Plump bright orange mussel meat nestled inside the gape
    g.ellipsoid(...p(12.2, 15.0, 13.0), 2.9, 2.6, 1.75, 0xff7b14);
    g.ellipsoid(...p(12.6, 16.0, 13.0), 1.6, 1.2, 1.0, 0xffa63d);

    // 3. Seared calamari ring tucked into the rice
    for (let c = 0; c < 14; c++) {
      const ca = (c / 14) * Math.PI * 2;
      const cu = 6.8 + Math.cos(ca) * 2.5;
      const cv = -11.5 + Math.sin(ca) * 2.5;
      const calColor = c % 4 === 0 ? 0xd9b179 : 0xf5ecd8;
      g.ellipsoid(...p(cu, 13.0, cv), 0.95, 0.85, 0.95, calColor);
    }

    // 4. Roasted red bell pepper strip with slight char flecks
    strand(g, [p(4.0, 12.6, 1.5), p(6.5, 13.4, 6.2), p(3.5, 13.2, 10.6)], 0xbe231d, 0.95);
    if (!isLod1) {
      g.set(...p(5.8, 14.3, 5.5).map(Math.round), 0x4d1713);
    }

    // 5. Green peas and parsley sprigs (micro-garnish skipped in LOD1)
    if (!isLod1) {
      const peaSpots = [
        [8.5, 12.6, -2.5],
        [15.5, 12.3, -11.5],
        [18.5, 12.2, 7.5],
        [4.5, 12.8, -6.5],
        [11.0, 12.5, -16.5],
      ];
      for (let pi = 0; pi < peaSpots.length; pi++) {
        const [pu, py, pv] = peaSpots[pi];
        g.ellipsoid(...p(pu, py, pv), 0.95, 0.85, 0.95, pi % 2 === 0 ? 0x478a33 : 0x67ad42);
      }
      // Fresh parsley sprig
      strand(g, [p(1.5, 13.0, 14.5), p(3.8, 13.6, 16.5)], 0x2d6928, 0.65);
      g.ellipsoid(...p(4.4, 13.8, 17.2), 1.1, 0.65, 1.0, 0x4c993a);
      g.ellipsoid(...p(2.6, 13.7, 17.0), 0.95, 0.6, 0.9, 0x3c8230);
    }

    // 6. Two sculpted lemon wedges opposite each other near the center
    if (k % 2 === 0) {
      for (let j = -5; j <= 5; j++) {
        const h = Math.floor(Math.sqrt(26 - j * j));
        for (let y = 0; y <= h; y++) {
          let lCol = 0xffe44d;
          if (y === h) lCol = 0xf2b705;
          else if (y === h - 1) lCol = 0xfbf5dc;
          else if (j % 3 === 0) lCol = 0xfff5b8;
          g.set(...p(1.8, 12 + y, j).map(Math.round), lCol);
        }
        strand(g, [p(1.8, 12, j), p(5.0, 12.2, j)], 0xffd62e, 0);
      }
    }
  }

  const handle = finish(id, g, ctx);
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.groundOffsetY = 0;
  handle.kineticParts = [];
  return handle;
}
