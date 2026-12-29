/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/cul_p2_mud_sealed_fruit_wine_jar.js
 * Session 4 Phase 2 Wave P2C07 (seat neon04):
 * Hand-thrown russet-brown glazed stoneware fruit wine jar with flat grounded
 * terracotta base, rounded shoulder, braided hemp-rope carrying net around the
 * belly, diagonal crimson paper vintage label with ink calligraphy strokes,
 * crimson neck cloth tied with hemp twine, thick domed ochre-clay mud seal over
 * the mouth, and an embossed crimson wax stamp on the shoulder.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_feast_mud_sealed_fruit_wine_jar';

export const spec = Object.freeze({
  id: entryId,
  name: '泥封果酒坛',
  category: 'small_prop',
  subCategory: 'culinary_beverage',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'ambient', foodSurfaceY: 0.24 }),
  serving: Object.freeze({ portions: 6, style: 'wine_jar' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['bottle', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.26, 0.30, 0.26]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.26, 0.30, 0.26]),
      }),
    ]),
  }),
});

const VS = 0.006;

const JAR_PROFILE = [
  [0, 10.6],
  [2, 11.4],
  [5, 13.2],
  [10, 15.8],
  [16, 17.4],
  [20, 17.5],
  [25, 16.4],
  [30, 13.8],
  [34, 10.2],
  [37, 7.6],
  [39, 7.4],
  [41, 8.6],
];

function jarRadiusAt(y) {
  if (y <= JAR_PROFILE[0][0]) return JAR_PROFILE[0][1];
  for (let i = 1; i < JAR_PROFILE.length; i += 1) {
    const [y0, r0] = JAR_PROFILE[i - 1];
    const [y1, r1] = JAR_PROFILE[i];
    if (y <= y1) {
      const t = (y - y0) / Math.max(1, y1 - y0);
      return r0 + (r1 - r0) * t;
    }
  }
  return JAR_PROFILE[JAR_PROFILE.length - 1][1];
}

function stampStonewareJar(g, cx, cz, pal) {
  // Strictly flat grounded unglazed terracotta foot at gy = 0..2
  lathe(
    g,
    cx,
    cz,
    [
      [0, 10.6],
      [1, 11.0],
      [2, 11.4],
    ],
    pal.terracottaBase
  );

  // Hand-thrown russet-brown glazed stoneware body (y = 3..41)
  for (let y = 3; y <= 41; y += 1) {
    const r = jarRadiusAt(y);
    const isWheelRib = y === 12 || y === 22 || y === 30;
    const col = y <= 5
      ? pal.jarDark
      : isWheelRib
        ? pal.jarHighlight
        : y >= 24 && y <= 33
          ? pal.jarChestnut
          : pal.jarRusset;
    g.ellipsoid(cx, y, cz, r, 0.55, r, col, 'glaze');
  }
}

function stampHempRopeNet(g, cx, cz, pal, isLod1) {
  // Horizontal braided hemp rope collar rings at lower belly (y=8) and upper shoulder (y=31)
  for (const ringY of [8, 31]) {
    const r = jarRadiusAt(ringY) + 0.65;
    const steps = isLod1 ? 32 : 56;
    for (let i = 0; i < steps; i += 1) {
      const a = (i / steps) * Math.PI * 2;
      const vx = Math.round(cx + Math.cos(a) * r);
      const vz = Math.round(cz + Math.sin(a) * r);
      const col = i % 2 === 0 ? pal.hempMid : pal.hempDark;
      g.set(vx, ringY, vz, col(vx, ringY, vz), 'fabric');
      g.set(vx, ringY + 1, vz, (i % 2 === 0 ? pal.hempLight : pal.hempMid)(vx, ringY + 1, vz), 'fabric');
    }
  }

  // Diagonal criss-cross hemp carrying net around the belly (y = 8..31)
  const strandCount = isLod1 ? 4 : 8;
  const dirs = isLod1 ? [1] : [1, -1];
  for (const dir of dirs) {
    for (let s = 0; s < strandCount; s += 1) {
      const baseAngle = (s / strandCount) * Math.PI * 2;
      const pts = [];
      const segs = isLod1 ? 6 : 12;
      for (let k = 0; k <= segs; k += 1) {
        const t = k / segs;
        const y = 8 + t * 23;
        const r = jarRadiusAt(y) + 0.65;
        const a = baseAngle + dir * t * (Math.PI * 0.62);
        pts.push([cx + Math.cos(a) * r, y, cz + Math.sin(a) * r]);
      }
      strand(g, pts, dir > 0 ? pal.hempMid : pal.hempDark, 0, 'fabric');
    }
  }

  // Twin braided hemp ear-loops on left (-X) and right (+X) shoulder
  for (const side of [-1, 1]) {
    const r31 = jarRadiusAt(31) + 0.5;
    strand(
      g,
      [
        [cx + side * r31, 31, cz - 2.2],
        [cx + side * (r31 + 2.4), 33.2, cz - 1.2],
        [cx + side * (r31 + 2.6), 34.4, cz],
        [cx + side * (r31 + 2.4), 33.2, cz + 1.2],
        [cx + side * r31, 31, cz + 2.2],
      ],
      pal.hempLight,
      0.7,
      'fabric'
    );
  }
}

function stampCrimsonVintageLabel(g, cx, cz, pal, isLod1) {
  // Diagonal diamond crimson paper vintage label adhered to the front (+Z) belly
  const cy = 20.5;
  const halfDiag = 6.8;

  for (let dy = -7; dy <= 7; dy += 1) {
    for (let dx = -7; dx <= 7; dx += 1) {
      const manhattan = Math.abs(dx) + Math.abs(dy);
      if (manhattan > halfDiag) continue;

      const y = Math.round(cy + dy);
      const r = jarRadiusAt(y) + 0.9;
      // Project onto front cylindrical surface (+Z)
      const angle = dx / Math.max(8, r);
      const vx = Math.round(cx + Math.sin(angle) * r);
      const vz = Math.round(cz + Math.cos(angle) * r);
      if (vx < 1 || vx > 42 || vz < 1 || vz > 42) continue;

      const isBorder = manhattan >= halfDiag - 1.1;
      let col = isBorder ? pal.labelGold : dy < 0 ? pal.labelBright : pal.labelRed;

      // Stylized ink calligraphy strokes inside the diamond
      if (!isBorder) {
        if (isLod1) {
          if (Math.abs(dx) <= 0.5 && Math.abs(dy) <= 3) {
            col = pal.inkBlack;
          }
        } else {
          const isVerticalSpine = Math.abs(dx) <= 0.5 && Math.abs(dy) <= 4;
          const isTopBar = dy === 3 && Math.abs(dx) <= 2;
          const isMidBar = dy === 0 && Math.abs(dx) <= 3;
          const isLowTick = dy === -3 && Math.abs(dx) <= 2;
          const isSideDot = (dx === -2 && dy === 1) || (dx === 2 && dy === -1);
          if (isVerticalSpine || isTopBar || isMidBar || isLowTick || isSideDot) {
            col = pal.inkBlack;
          }
        }
      }

      g.set(vx, y, vz, col(vx, y, vz), 'fabric');
    }
  }
}

function stampNeckClothTwineAndMudSeal(g, cx, cz, pal, isLod1) {
  // Crimson cloth draped over jar mouth (y = 35..42) with pleated skirt around neck
  for (let y = 35; y <= 42; y += 1) {
    const baseR = jarRadiusAt(Math.min(41, y));
    const skirtFlare = y <= 37 ? (38 - y) * 0.65 : 0.75;
    const rOuter = baseR + skirtFlare;
    const steps = 48;
    for (let i = 0; i < steps; i += 1) {
      const a = (i / steps) * Math.PI * 2;
      const pleat = Math.sin(a * 9) * (y <= 37 ? 0.55 : 0.2);
      // Irregular scalloped cloth hem at y = 35
      if (y === 35 && pleat < -0.1) continue;
      const rr = rOuter + pleat;
      const vx = Math.round(cx + Math.cos(a) * rr);
      const vz = Math.round(cz + Math.sin(a) * rr);
      const col = pleat > 0.2 ? pal.clothBright : pleat < -0.15 ? pal.clothFold : pal.clothRed;
      g.set(vx, y, vz, col(vx, y, vz), 'fabric');
      // Thickened cloth shell
      const ix = Math.round(cx + Math.cos(a) * (rr - 0.8));
      const iz = Math.round(cz + Math.sin(a) * (rr - 0.8));
      g.set(ix, y, iz, pal.clothRed(ix, y, iz), 'fabric');
    }
  }
  // Solid crimson cloth cap across mouth at y = 41..42
  g.ellipsoid(cx, 41.5, cz, 8.8, 0.8, 8.8, pal.clothRed, 'fabric');

  // Tightly wound hemp twine band around neck waist (y = 37..38)
  for (const ty of [37, 38]) {
    const r = jarRadiusAt(ty) + 1.35;
    const steps = 40;
    for (let i = 0; i < steps; i += 1) {
      const a = (i / steps) * Math.PI * 2;
      const vx = Math.round(cx + Math.cos(a) * r);
      const vz = Math.round(cz + Math.sin(a) * r);
      const col = (i + ty) % 2 === 0 ? pal.hempLight : pal.hempDark;
      g.set(vx, ty, vz, col(vx, ty, vz), 'fabric');
    }
  }

  // Hanging knotted twine tails down the front-right shoulder toward the wax stamp
  strand(
    g,
    [
      [cx + 5.2, 37, cz + 6.8],
      [cx + 6.2, 34, cz + 8.5],
      [cx + 6.8, 31, cz + 10.6],
    ],
    pal.hempLight,
    0,
    'fabric'
  );
  if (!isLod1) {
    strand(
      g,
      [
        [cx + 4.0, 37, cz + 7.4],
        [cx + 4.4, 34, cz + 9.4],
        [cx + 4.2, 32, cz + 10.8],
      ],
      pal.hempMid,
      0,
      'fabric'
    );
  }

  // Thick domed ochre-clay mud seal sculpted over the crimson cloth crown (y = 41..48)
  const sealLayers = [
    [41, 9.2],
    [42, 9.5],
    [43, 9.1],
    [44, 8.4],
    [45, 7.3],
    [46, 5.9],
    [47, 4.1],
    [48, 2.2],
  ];
  for (const [y, rad] of sealLayers) {
    for (let dz = -10; dz <= 10; dz += 1) {
      for (let dx = -10; dx <= 10; dx += 1) {
        const d = Math.hypot(dx, dz);
        const angle = Math.atan2(dz, dx);
        // Subtle hand-packed organic clay irregularity
        const wobble = isLod1 ? 0 : Math.sin(angle * 5 + y * 0.9) * 0.35;
        if (d > rad + wobble) continue;
        const vx = Math.round(cx + dx);
        const vz = Math.round(cz + dz);
        const col = y === 41
          ? pal.mudDark
          : y >= 47 || (d < rad * 0.55 && y >= 45)
            ? pal.mudPale
            : pal.mudOchre;
        g.set(vx, y, vz, col(vx, y, vz), 'soil');
      }
    }
  }
}

function stampShoulderWaxSeal(g, cx, cz, pal, isLod1) {
  // Embossed crimson wax stamp pressed onto front-right shoulder (y = 29..33)
  const sx = cx + 6.8;
  const sy = 31.0;
  const sz = cz + 11.4;
  g.ellipsoid(sx, sy, sz, 2.4, 2.2, 1.3, pal.waxRed, 'glaze');
  // Raised circular rim & inner seal emboss
  g.ellipsoid(sx, sy, sz + 0.6, 1.8, 1.6, 0.7, pal.waxBright, 'glaze');
  g.ellipsoid(sx, sy, sz + 0.8, 1.0, 1.0, 0.5, pal.waxDark, 'glaze');
  if (!isLod1) {
    // Small melted wax drip tail beneath the stamp
    g.set(Math.round(sx), Math.round(sy - 3), Math.round(sz + 0.4), pal.waxRed(sx, sy - 3, sz), 'glaze');
    g.set(Math.round(sx), Math.round(sy - 4), Math.round(sz + 0.6), pal.waxBright(sx, sy - 4, sz), 'glaze');
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(44, 50, 44, VS);
  g.materialKeys = ['glaze'];
  g._matIndexByKey = new Map([['glaze', 1]]);

  const pal = {
    terracottaBase: paint('ashlar', 0x7d4c36),
    jarDark: paint('glaze', 0x4a2211),
    jarRusset: paint('glaze', 0x6e361c),
    jarChestnut: paint('glaze', 0x8a4825),
    jarHighlight: paint('glaze', 0xa85f33),
    hempDark: paint('silk', 0x8f6e3c),
    hempMid: paint('silk', 0xc29e63),
    hempLight: paint('silk', 0xdcc089),
    labelRed: paint('plaster', 0xb5211f),
    labelBright: paint('plaster', 0xd4352c),
    labelGold: paint('metal', 0xd9a841),
    inkBlack: paint('ashlar', 0x1e1918),
    clothFold: paint('silk', 0x731216),
    clothRed: paint('silk', 0x9e1b1e),
    clothBright: paint('silk', 0xc22b29),
    mudDark: paint('ashlar', 0x875f29),
    mudOchre: paint('plaster', 0xb58643),
    mudPale: paint('plaster', 0xcfa563),
    waxDark: paint('glaze', 0x6b0d12),
    waxRed: paint('glaze', 0x9e151b),
    waxBright: paint('glaze', 0xc9262b),
  };

  const cx = 21.5;
  const cz = 21.5;

  // 1. Hand-thrown russet-brown glazed stoneware jar with flat grounded base at gy = 0
  stampStonewareJar(g, cx, cz, pal);

  // 2. Braided hemp-rope carrying net & shoulder ear-loops
  stampHempRopeNet(g, cx, cz, pal, isLod1);

  // 3. Diagonal crimson paper vintage label with ink calligraphy strokes
  stampCrimsonVintageLabel(g, cx, cz, pal, isLod1);

  // 4. Crimson neck cloth tied with hemp twine & domed ochre-clay mud seal
  stampNeckClothTwineAndMudSeal(g, cx, cz, pal, isLod1);

  // 5. Embossed crimson wax stamp on front-right shoulder
  stampShoulderWaxSeal(g, cx, cz, pal, isLod1);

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

export const fluidContainers = Object.freeze([
  Object.freeze({
    "id": "c6_feast_mud_sealed_fruit_wine_jar_vessel",
    "kind": "ale_vessel",
    "closedShell": true,
    "initialMass": 0,
    "capacityLiters": 4.159,
    "floorY": 0.053,
    "rimY": 0.25,
    "innerBoundsM": {
      "min": [
        -0.082,
        0.053,
        -0.082
      ],
      "max": [
        0.082,
        0.25,
        0.082
      ]
    },
    "fillPort": {
      "localPos": [
        0,
        0.25,
        0
      ],
      "normal": [
        0,
        1,
        0
      ],
      "radiusM": 0.07
    },
    "pourPort": {
      "localPos": [
        0.074,
        0.25,
        0
      ],
      "normal": [
        0.707,
        0.707,
        0
      ],
      "radiusM": 0.029
    }
  }),
]);
