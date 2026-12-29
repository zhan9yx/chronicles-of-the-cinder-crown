/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/cul_p2_stew_terracotta_pot.js
 * Pack: pack_c6_camp_feasts_and_tavern_dishes
 * Rustic terracotta beef-and-root stew pot: flat grounded braided woven straw trivet at
 * gy = 0, hand-thrown terracotta casserole pot with darkened fire-kissed lower belly,
 * glazed amber interior rim, twin pinched terracotta ear handles, and a tilted domed
 * terracotta lid resting half-ajar against the back-left side; filled with rich glossy
 * golden-brown beef stew, braised beef chunks, white turnip cubes, orange carrot slices,
 * green leek rings, and a floating bay leaf.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_feast_stew_terracotta_pot';

export const spec = Object.freeze({
  id: entryId,
  name: '陶土炖肉砂锅',
  category: 'small_prop',
  subCategory: 'culinary_feast',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.12 }),
  serving: Object.freeze({ portions: 4, style: 'shared_pot' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['bowl', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.20, 0.30]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.20, 0.30]),
      }),
    ]),
  }),
});

const VS = 0.006;
const GRID_W = 54;
const GRID_H = 34;
const GRID_D = 50;
const CX = 27;
const CZ = 25;

function hash2D(x, z, seed) {
  let h = ((Math.round(x) * 374761393) ^ (Math.round(z) * 668265263) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Builds the flat grounded braided woven straw trivet (gy = 0..1, bufMinY = 0).
 */
function buildWovenStrawTrivet(g, pal) {
  for (let y = 0; y <= 1; y += 1) {
    const rMax = y === 0 ? 19.2 : 19.6;
    for (let dz = -20; dz <= 20; dz += 1) {
      for (let dx = -20; dx <= 20; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rMax) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const theta = Math.atan2(dz, dx);
        const coil = Math.floor(r / 2.2);
        const stitch = Math.abs(Math.sin(theta * 14 + coil * 0.7)) > 0.92;

        let col;
        if (y === 0) {
          col = pal.strawDark(x, y, z);
        } else if (stitch) {
          col = pal.strawBind(x, y, z);
        } else if (coil % 2 === 0) {
          col = pal.strawBright(x, y, z);
        } else {
          col = pal.strawMid(x, y, z);
        }
        g.set(x, y, z, col, 'thatch');
      }
    }
  }
}

/**
 * Builds the rustic hand-thrown terracotta casserole pot with darkened
 * fire-kissed lower belly, glazed amber interior rim, and twin pinched ear handles.
 */
function buildTerracottaCasserolePot(g, pal, isLod1) {
  // Solid fire-darkened terracotta base resting squarely on the straw trivet (gy = 2..3)
  lathe(
    g,
    CX,
    CZ,
    [
      [2, 14.5],
      [3, 15.8],
    ],
    pal.clayCharred
  );

  // Hand-thrown rounded pot belly & glazed amber interior lining (gy = 4..23)
  for (let y = 4; y <= 23; y += 1) {
    const t = (y - 4) / 19;
    // Classic rounded Dutch-oven / casserole silhouette with gentle neck and rolled lip
    let rOut = 15.8 + 3.4 * Math.sin(t * Math.PI * 0.92);
    if (y >= 22) rOut += 0.65;
    const rIn = y <= 5 ? 0 : rOut - 1.9;

    for (let dz = -21; dz <= 21; dz += 1) {
      for (let dx = -21; dx <= 21; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;

        const x = CX + dx;
        const z = CZ + dz;
        const isInner = y >= 6 && r < rIn + 0.95;
        const isRim = y >= 22;

        if (isInner || isRim) {
          // Glazed honey-amber interior and rolled rim lip
          const col = isRim && r > rOut - 0.85
            ? pal.glazeAmberBright(x, y, z)
            : y >= 20
              ? pal.glazeAmberMid(x, y, z)
              : pal.glazeAmberDark(x, y, z);
          g.set(x, y, z, col, 'glaze');
        } else {
          // Exterior rustic terracotta with fire-kissed soot gradient on lower belly
          const theta = Math.atan2(dz, dx);
          const sootWave = 8.6 + 2.2 * Math.sin(theta * 3 + 0.8) + 1.2 * Math.cos(theta * 5);
          let col;
          if (y < sootWave - 2.2) {
            col = pal.clayCharred(x, y, z);
          } else if (y < sootWave) {
            col = pal.clayScorched(x, y, z);
          } else if (y === 19 || y === 15) {
            // Subtle hand-thrown potter's wheel ribs
            col = pal.clayBright(x, y, z);
          } else if (!isLod1 && hash2D(x + y * 3, z, 23) > 0.87) {
            // Fine rustic kiln-fired clay mottling (LOD0 only)
            col = pal.clayScorched(x, y, z);
          } else {
            col = pal.clayMid(x, y, z);
          }
          g.set(x, y, z, col);
        }
      }
    }
  }

  // Twin pinched terracotta ear handles on left (-X) and right (+X) sides (gy = 16..20)
  for (const side of [-1, 1]) {
    const xBase = CX + side * 18;
    const xOuter = CX + side * 22;
    strand(
      g,
      [
        [xBase, 19, CZ - 4],
        [xOuter, 19, CZ - 3],
        [xOuter, 18, CZ],
        [xOuter, 19, CZ + 3],
        [xBase, 19, CZ + 4],
      ],
      pal.clayBright,
      1.0
    );
    // Lower pinched support underside of each ear handle
    strand(
      g,
      [
        [xBase, 17, CZ - 3],
        [xOuter - side * 1, 17, CZ],
        [xBase, 17, CZ + 3],
      ],
      pal.clayMid,
      0.85
    );
  }
}

/**
 * Fills the terracotta casserole with rich golden-brown beef gravy stew,
 * tender braised beef chunks, white turnip cubes, orange carrots, green
 * leek rings, and a floating bay leaf.
 */
function buildBeefAndRootStew(g, pal, isLod1) {
  // 1. Rich glossy golden-brown stew broth (gy = 14..20)
  for (let y = 14; y <= 20; y += 1) {
    const rMax = y <= 17 ? 16.8 : 16.1;
    for (let dz = -17; dz <= 17; dz += 1) {
      for (let dx = -17; dx <= 17; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rMax) continue;
        const x = CX + dx;
        const z = CZ + dz;

        if (y < 20) {
          g.set(x, y, z, pal.gravyDark(x, y, z), 'glaze');
        } else {
          const shimmer = Math.sin(dx * 0.52 + dz * 0.48) + 0.5 * Math.cos(r * 0.7);
          let col = pal.gravyMid(x, y, z);
          if (shimmer > 0.75) col = pal.gravyGold(x, y, z);
          else if (shimmer < -0.65) col = pal.gravyDark(x, y, z);
          g.set(x, y, z, col, 'glaze');
        }
      }
    }
  }

  // 2. Hearty braised beef chunks emerging from the stew (gy = 19..22)
  const beefChunks = [
    { x: CX + 4, y: 20.6, z: CZ + 3, rx: 2.6, ry: 1.7, rz: 2.2 },
    { x: CX - 2, y: 20.5, z: CZ + 8, rx: 2.5, ry: 1.6, rz: 2.1 },
    { x: CX + 9, y: 20.4, z: CZ - 2, rx: 2.4, ry: 1.6, rz: 2.3 },
    { x: CX + 2, y: 20.6, z: CZ - 5, rx: 2.5, ry: 1.7, rz: 2.1 },
    { x: CX - 6, y: 20.4, z: CZ + 3, rx: 2.3, ry: 1.5, rz: 2.2 },
    { x: CX + 7, y: 20.3, z: CZ + 8, rx: 2.2, ry: 1.5, rz: 2.0 },
  ];
  for (const b of beefChunks) {
    g.ellipsoid(b.x, b.y, b.z, b.rx, b.ry, b.rz, pal.beefBraised, 'glaze');
    // Glossy seared gravy crown highlight on each beef chunk
    g.ellipsoid(b.x - 0.5, b.y + 1.0, b.z - 0.4, b.rx * 0.65, 0.55, b.rz * 0.65, pal.beefGloss, 'glaze');
  }

  // 3. Soft white turnip cubes nestled in the golden stew
  const turnips = [
    { x: CX + 1, z: CZ + 2 },
    { x: CX + 9, z: CZ + 4 },
    { x: CX - 4, z: CZ + 10 },
    { x: CX + 6, z: CZ - 7 },
    { x: CX - 1, z: CZ - 10 },
  ];
  for (const t of turnips) {
    g.box(t.x - 1, 19, t.z - 1, t.x + 1, 21, t.z + 1, pal.turnipWhite, 'plaster');
    g.set(t.x, 21, t.z, pal.turnipCream(t.x, 21, t.z), 'plaster');
  }

  // 4. Bright orange stewed carrot medallions
  const carrots = [
    { x: CX + 6, z: CZ + 0 },
    { x: CX + 3, z: CZ + 9 },
    { x: CX - 3, z: CZ + 0 },
    { x: CX + 11, z: CZ - 6 },
    { x: CX + 0, z: CZ - 2 },
    { x: CX - 8, z: CZ + 7 },
  ];
  for (const c of carrots) {
    g.ellipsoid(c.x, 20.5, c.z, 1.85, 1.0, 1.85, pal.carrotOrange, 'plaster');
    g.set(c.x, 21, c.z, pal.carrotCore(c.x, 21, c.z), 'plaster');
  }

  // 5. Sliced green leek rings floating across the stew
  const leeks = [
    { x: CX + 5, z: CZ + 6 },
    { x: CX + 11, z: CZ + 1 },
    { x: CX + 1, z: CZ + 6 },
    { x: CX + 4, z: CZ - 3 },
    { x: CX - 5, z: CZ + 6 },
  ];
  for (const l of leeks) {
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r >= 0.85 && r <= 2.0) {
          const x = l.x + dx;
          const z = l.z + dz;
          const col = r > 1.45 ? pal.leekGreen(x, 21, z) : pal.leekPale(x, 21, z);
          g.set(x, 21, z, col, 'foliage');
        }
      }
    }
  }

  // 6. Floating olive-sage bay leaf near the center-front of the stew (gy = 21)
  const bx = CX + 3;
  const bz = CZ + 4;
  const cosB = Math.cos(0.45);
  const sinB = Math.sin(0.45);
  for (let u = -3.2; u <= 3.2; u += 0.65) {
    const halfW = 1.45 * Math.sqrt(Math.max(0, 1 - (u / 3.3) * (u / 3.3)));
    for (let v = -halfW; v <= halfW; v += 0.65) {
      const wx = Math.round(bx + u * cosB - v * sinB);
      const wz = Math.round(bz + u * sinB + v * cosB);
      const isMidrib = Math.abs(v) < 0.42;
      g.set(wx, 21, wz, isMidrib ? pal.bayVein(wx, 21, wz) : pal.bayLeaf(wx, 21, wz), 'foliage');
    }
  }

  // 7. Tiny chopped leek & parsley flecks scattered on the gravy (LOD0 only)
  if (!isLod1) {
    for (let dz = -13; dz <= 13; dz += 1) {
      for (let dx = -13; dx <= 13; dx += 1) {
        if (Math.hypot(dx, dz) > 13.8) continue;
        const x = CX + dx;
        const z = CZ + dz;
        if (g.isSolid(x, 21, z)) continue;
        const h = hash2D(x, z, 107);
        if (h > 0.925) {
          const col = h > 0.96 ? pal.leekBright(x, 21, z) : pal.leekGreen(x, 21, z);
          g.set(x, 21, z, col, 'foliage');
        }
      }
    }
  }
}

/**
 * Sculpts the domed terracotta casserole lid resting tilted half-ajar against
 * the back-left pot rim so the hearty stew remains prominently visible.
 */
function buildTiltedTerracottaLid(g, pal) {
  // Lid pivot near the back-left rim, tilted back-left at ~32 deg
  const lx0 = CX - 9.2;
  const ly0 = 24.4;
  const lz0 = CZ - 8.2;

  // Orthonormal basis for the tilted lid plane:
  // Slope axis s along (-0.74, 0, -0.67) tilted upward by 0.56 rad
  const tilt = 0.56;
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);
  const ax = -0.74;
  const az = -0.67;
  // Tangent axis t perpendicular to slope axis in XZ plane: (0.67, 0, -0.74)
  const tx = 0.67;
  const tz = -0.74;

  const toWorld = (u, v, h) => [
    lx0 + u * ax * cosT + v * tx - h * ax * sinT,
    ly0 + u * sinT + h * cosT,
    lz0 + u * az * cosT + v * tz - h * az * sinT,
  ];

  const lidR = 14.8;
  for (let u = -lidR; u <= lidR; u += 0.65) {
    for (let v = -lidR; v <= lidR; v += 0.65) {
      const r = Math.hypot(u, v);
      if (r > lidR) continue;
      const rn = r / lidR;
      const domeH = 3.6 * (1.0 - rn * rn);

      // Two-voxel thick domed lid shell: glazed underside + rustic terracotta exterior
      for (const layer of [-0.6, 0.35, 1.15]) {
        const [wx, wy, wz] = toWorld(u, v, domeH + layer);
        const ix = Math.round(wx);
        const iy = Math.round(wy);
        const iz = Math.round(wz);
        if (iy < 12 || iy >= GRID_H - 1 || ix < 1 || ix >= GRID_W - 1 || iz < 1 || iz >= GRID_D - 1) continue;

        if (layer < 0) {
          g.set(ix, iy, iz, pal.glazeAmberDark(ix, iy, iz), 'glaze');
        } else if (rn > 0.88) {
          g.set(ix, iy, iz, pal.clayBright(ix, iy, iz));
        } else if (Math.abs(rn - 0.52) < 0.06) {
          g.set(ix, iy, iz, pal.clayScorched(ix, iy, iz));
        } else {
          g.set(ix, iy, iz, pal.clayMid(ix, iy, iz));
        }
      }
    }
  }

  // Pinched rounded terracotta knob at the tilted dome apex
  const [kx, ky, kz] = toWorld(0, 0, 5.4);
  const [nkx, nky, nkz] = toWorld(0, 0, 4.1);
  g.ellipsoid(nkx, nky, nkz, 1.5, 1.3, 1.5, pal.clayMid);
  g.ellipsoid(kx, ky, kz, 2.35, 1.65, 2.35, pal.clayBright);
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  g.materialKeys = ['tile'];
  g._matIndexByKey = new Map([['tile', 1]]);

  const pal = {
    strawMid: paint('thatch', 0xc99c4e),
    strawBright: paint('thatch', 0xe0ba6e),
    strawDark: paint('thatch', 0x9c7230),
    strawBind: paint('timber', 0x734e1c),

    clayMid: paint('plaster', 0xb85c38),
    clayBright: paint('plaster', 0xd1734a),
    clayScorched: paint('ashlar', 0x783c24),
    clayCharred: paint('ashlar', 0x452217),

    glazeAmberMid: paint('glaze', 0xb86820),
    glazeAmberBright: paint('glaze', 0xd9862e),
    glazeAmberDark: paint('glaze', 0x824412),

    gravyMid: paint('glaze', 0x854918),
    gravyGold: paint('glaze', 0xb06824),
    gravyDark: paint('glaze', 0x592d0c),

    beefBraised: paint('plaster', 0x522715),
    beefGloss: paint('glaze', 0x70371d),

    turnipWhite: paint('plaster', 0xefe9d8),
    turnipCream: paint('silk', 0xdfd4bc),

    carrotOrange: paint('plaster', 0xe36e1c),
    carrotCore: paint('plaster', 0xf59238),

    leekGreen: paint('silk', 0x4b9436),
    leekBright: paint('silk', 0x74bd4f),
    leekPale: paint('silk', 0xd2e3a6),

    bayLeaf: paint('silk', 0x476930),
    bayVein: paint('silk', 0x7a9e58),
  };

  // 1. Flat grounded braided woven straw trivet (gy = 0..1)
  buildWovenStrawTrivet(g, pal);

  // 2. Rustic hand-thrown terracotta casserole pot with glazed amber rim & ear handles
  buildTerracottaCasserolePot(g, pal, isLod1);

  // 3. Rich golden-brown beef & root-vegetable stew with bay leaf
  buildBeefAndRootStew(g, pal, isLod1);

  // 4. Tilted domed terracotta lid resting half-ajar against the back-left side
  buildTiltedTerracottaLid(g, pal);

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
    "id": "c6_feast_stew_terracotta_pot_broth_cavity",
    "kind": "culinary_broth_cavity",
    "fluidRole": "culinary_broth_cavity",
    "closedShell": true,
    "initialMass": 0,
    "capacityLiters": 3.847,
    "floorY": 0.036,
    "rimY": 0.168,
    "innerBoundsM": {
      "min": [
        -0.102,
        0.036,
        -0.091
      ],
      "max": [
        0.102,
        0.168,
        0.091
      ]
    },
    "fillPort": {
      "localPos": [
        0,
        0.168,
        0
      ],
      "normal": [
        0,
        1,
        0
      ],
      "radiusM": 0.077
    },
    "pourPort": {
      "localPos": [
        0.092,
        0.168,
        0
      ],
      "normal": [
        0.707,
        0.707,
        0
      ],
      "radiusM": 0.032
    }
  }),
]);
