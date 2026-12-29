/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/cul_p2_red_braised_wyvern_stew.js
 * Session 4 Phase 2 Wave P2C08 (seat neon04):
 * Heavy dark-crimson glazed stoneware stew pot on a flat grounded dark iron-banded
 * clay brazier base, banded with hammered bronze straps and twin lion-ring handles.
 * Filled with deep glossy spiced crimson-mahogany braised broth packed with chunky
 * seared wyvern-tail meat medallions, blistered red chili peppers, star anise pods,
 * braised lotus-root slices, baby bok-choy greens, and julienned ginger strips.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_feast_red_braised_wyvern_stew';

export const spec = Object.freeze({
  id: entryId,
  name: '红烧飞龙炖锅',
  category: 'small_prop',
  subCategory: 'culinary_feast',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.102 }),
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
        sizeM: Object.freeze([0.288, 0.132, 0.276]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.288, 0.132, 0.276]),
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

function stampStewPot(g, cx, cz, pal, isLod1) {
  // Strictly flat grounded dark iron-banded clay brazier base at gy = 0..2
  lathe(
    g,
    cx,
    cz,
    [
      [0, 16.8],
      [1, 17.4],
      [2, 18.0],
    ],
    pal.ironBase,
    'iron'
  );

  // Heavy dark-crimson glazed stoneware pot body (y = 3..21)
  const potProfile = [
    [3, 19.0],
    [5, 20.6],
    [8, 21.8],
    [12, 22.1],
    [16, 21.6],
    [19, 20.6],
    [20, 21.4],
    [21, 21.6],
  ];
  lathe(g, cx, cz, potProfile, pal.potCrimson);

  // Darker kiln-fired lower glaze & rolled rim highlight
  g.ellipsoid(cx, 3, cz, 19.1, 0.55, 19.1, pal.potDeep);
  g.ellipsoid(cx, 21, cz, 21.6, 0.55, 21.6, pal.potRim);

  // Hammered bronze circumferential straps at y = 6..7 and y = 15..16
  for (const [by, rad] of [[6, 21.4], [7, 21.8], [15, 22.1], [16, 21.9]]) {
    const steps = 64;
    for (let i = 0; i < steps; i += 1) {
      const a = (i / steps) * Math.PI * 2;
      const vx = Math.round(cx + Math.cos(a) * rad);
      const vz = Math.round(cz + Math.sin(a) * rad);
      const col = i % 4 === 0 ? pal.bronzeBright : by % 2 === 0 ? pal.bronzeMid : pal.bronzeDark;
      g.set(vx, by, vz, col(vx, by, vz), 'brass');
    }
  }

  // Four vertical bronze strap ribs joining the upper and lower bronze hoops
  for (let k = 0; k < 4; k += 1) {
    const a = k * (Math.PI / 2) + Math.PI / 4;
    for (let y = 7; y <= 15; y += 1) {
      const r = y <= 8 ? 21.8 : y <= 13 ? 22.4 : 22.1;
      const vx = Math.round(cx + Math.cos(a) * r);
      const vz = Math.round(cz + Math.sin(a) * r);
      g.set(vx, y, vz, pal.bronzeMid(vx, y, vz), 'brass');
      if (!isLod1 && (y === 8 || y === 14)) {
        const rx = Math.round(cx + Math.cos(a) * (r + 0.7));
        const rz = Math.round(cz + Math.sin(a) * (r + 0.7));
        g.set(rx, y, rz, pal.bronzeBright(rx, y, rz), 'brass');
      }
    }
  }

  // Hollow interior basin (y = 5..21)
  for (let y = 5; y <= 21; y += 1) {
    const ir = y <= 7 ? 17.6 : y <= 16 ? 19.2 : 18.6;
    for (let z = 6; z <= 49; z += 1) {
      for (let x = 6; x <= 49; x += 1) {
        if (Math.hypot(x - cx, z - cz) <= ir) {
          g.clear(x, y, z);
        }
      }
    }
  }

  // Twin hammered-bronze lion-ring handles on left (-X) and right (+X)
  for (const side of [-1, 1]) {
    const bx = cx + side * 22.3;
    // Sculpted lion-head boss escutcheon mounted on upper bronze band
    g.ellipsoid(bx, 15.5, cz, 1.8, 2.3, 2.6, pal.bronzeMid, 'brass');
    g.ellipsoid(bx + side * 0.9, 15.8, cz, 1.0, 1.3, 1.5, pal.bronzeBright, 'brass');
    if (!isLod1) {
      // Lion eyes & brow ridge accents
      g.set(Math.round(bx + side * 1.4), 16, Math.round(cz - 1), pal.bronzeDark(bx, 16, cz), 'brass');
      g.set(Math.round(bx + side * 1.4), 16, Math.round(cz + 1), pal.bronzeDark(bx, 16, cz), 'brass');
    }

    // Suspended heavy bronze lion-ring hanging below the boss (y = 10..15)
    const rx = cx + side * 23.8;
    strand(
      g,
      [
        [bx + side * 1.0, 14.5, cz - 0.8],
        [rx, 13.5, cz - 2.6],
        [rx, 11.2, cz - 2.2],
        [rx, 10.2, cz],
        [rx, 11.2, cz + 2.2],
        [rx, 13.5, cz + 2.6],
        [bx + side * 1.0, 14.5, cz + 0.8],
      ],
      pal.bronzeBright,
      0.75,
      'brass'
    );
  }
}

function stampBraisedBroth(g, cx, cz, pal, isLod1) {
  // Deep glossy spiced crimson-mahogany braised broth (y = 5..17, surface at 0.102m)
  for (let y = 5; y <= 17; y += 1) {
    const rMax = y <= 7 ? 17.6 : y <= 16 ? 19.2 : 18.6;
    for (let z = 7; z <= 48; z += 1) {
      for (let x = 7; x <= 48; x += 1) {
        const d = Math.hypot(x - cx, z - cz);
        if (d > rMax) continue;
        let col = pal.brothDeep;
        if (y === 17) {
          const ring = Math.sin(d * 0.95);
          col = d > 16.0
            ? pal.brothDeep
            : ring > 0.35
              ? pal.brothSheen
              : pal.brothRed;
        }
        g.set(x, y, z, col(x, y, z));
      }
    }
  }

  // LOD0 only: tiny golden chili seeds & glistening oil droplets on broth surface
  if (!isLod1) {
    for (let z = 11; z <= 44; z += 1) {
      for (let x = 11; x <= 44; x += 1) {
        if (Math.hypot(x - cx, z - cz) > 17.2) continue;
        const h = hash2D(x, z, 97);
        if (h > 0.962) {
          g.set(x, 17, z, pal.chiliSeed(x, 17, z));
        }
      }
    }
  }
}

function stampWyvernMedallion(g, mx, mz, yBase, angle, pal, isLod1) {
  const ca = Math.cos(angle);
  const sa = Math.sin(angle);
  const rx = 4.6;
  const rz = 3.8;

  for (let dy = 0; dy <= 4; dy += 1) {
    const taper = 1.0 - Math.max(0, dy - 2) * 0.1;
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const lx = dx * ca + dz * sa;
        const lz = -dx * sa + dz * ca;
        const nx = lx / (rx * taper);
        const nz = lz / (rz * taper);
        const r2 = nx * nx + nz * nz;
        if (r2 > 1.0) continue;

        const vx = Math.round(mx + dx);
        const vz = Math.round(mz + dz);
        const vy = yBase + dy;

        let col = pal.wyvernMeat;
        if (r2 < 0.08) {
          // Dark braised marrow core
          col = pal.marrowDark;
        } else if (r2 < 0.22) {
          // Pale central wyvern tail bone ring
          col = pal.boneCream;
        } else if (r2 > 0.78) {
          // Glossy dark caramelized wyvern skin/rind rim
          col = dy >= 3 ? pal.wyvernSear : pal.wyvernSkin;
        } else if (dy >= 3) {
          col = (Math.round(lx + lz) % 3 === 0) ? pal.wyvernSear : pal.wyvernGlaze;
        }
        g.set(vx, vy, vz, col(vx, vy, vz));
      }
    }
  }

  // LOD0 only: delicate pale-gold julienned ginger strips draped across medallion top
  if (!isLod1) {
    const gx0 = mx - ca * 2.2;
    const gz0 = mz - sa * 2.2;
    const gx1 = mx + ca * 2.4;
    const gz1 = mz + sa * 2.4;
    strand(g, [[gx0, yBase + 4, gz0], [gx1, yBase + 4, gz1]], pal.gingerGold);
  }
}

function stampLotusRootSlice(g, lx, lz, yTop, pal) {
  const rad = 3.6;
  for (let dz = -4; dz <= 4; dz += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d > rad) continue;
      // Characteristic lotus-root radial holes filled with dark red broth
      const a = Math.atan2(dz, dx);
      const isHole = d > 1.2 && d < 2.4 && Math.abs(Math.sin(a * 3)) > 0.72;
      const col = isHole
        ? pal.brothDeep
        : d > rad - 0.85
          ? pal.lotusEdge
          : pal.lotusBase;
      g.set(lx + dx, yTop, lz + dz, col(lx + dx, yTop, lz + dz));
      g.set(lx + dx, yTop - 1, lz + dz, pal.lotusEdge(lx + dx, yTop - 1, lz + dz));
    }
  }
}

function stampStarAnisePod(g, ax, az, yTop, pal) {
  g.set(ax, yTop + 1, az, pal.aniseRim(ax, yTop + 1, az));
  for (let p = 0; p < 6; p += 1) {
    const a = (p / 6) * Math.PI * 2 + 0.25;
    strand(
      g,
      [
        [ax, yTop, az],
        [ax + Math.cos(a) * 2.4, yTop + 0.5, az + Math.sin(a) * 2.4],
      ],
      p % 2 === 0 ? pal.aniseDark : pal.aniseRim
    );
  }
}

function stampBabyBokChoy(g, bx, bz, angle, pal) {
  const ca = Math.cos(angle);
  const sa = Math.sin(angle);
  // Crisp pale-jade stalk base fanning into deep emerald ruffled leaves
  for (let s = -3; s <= 5; s += 1) {
    const t = (s + 3) / 8; // 0 = stalk base, 1 = leafy crown
    const halfW = 1.2 + t * 2.6;
    for (let w = -Math.ceil(halfW); w <= Math.ceil(halfW); w += 1) {
      if (Math.abs(w) > halfW) continue;
      const vx = Math.round(bx + s * ca - w * sa);
      const vz = Math.round(bz + s * sa + w * ca);
      const vy = 17 + (t > 0.45 ? 1 : 0) + (Math.abs(w) > halfW - 0.9 && t > 0.5 ? 1 : 0);
      const col = t < 0.42
        ? pal.bokStalk
        : Math.abs(w) < 0.8 && t < 0.72
          ? pal.bokStalk
          : Math.abs(w) > halfW - 1.0
            ? pal.bokBright
            : pal.bokLeaf;
      g.set(vx, vy, vz, col(vx, vy, vz));
      if (vy > 17) {
        g.set(vx, 17, vz, pal.bokLeaf(vx, 17, vz));
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(56, 28, 56, VS);
  g.materialKeys = ['glaze'];
  g._matIndexByKey = new Map([['glaze', 1]]);

  const pal = {
    ironBase: paint('metal', 0x262930),
    potDeep: paint('glaze', 0x3b1014),
    potCrimson: paint('glaze', 0x63191d),
    potRim: paint('glaze', 0x852527),
    bronzeDark: paint('metal', 0x6e4d22),
    bronzeMid: paint('metal', 0xa87a38),
    bronzeBright: paint('metal', 0xd6a656),
    brothDeep: paint('glaze', 0x5c140c),
    brothRed: paint('glaze', 0x8a1e10),
    brothSheen: paint('glaze', 0xb83516),
    wyvernSkin: paint('scale', 0x2e1a18),
    wyvernSear: paint('ashlar', 0x45150a),
    wyvernMeat: paint('glaze', 0x7d2914),
    wyvernGlaze: paint('glaze', 0xa83b18),
    boneCream: paint('plaster', 0xe8d9be),
    marrowDark: paint('glaze', 0x6b2814),
    chiliRed: paint('glaze', 0xd41c14),
    chiliBlister: paint('ashlar', 0x4d120c),
    chiliStem: paint('silk', 0x3b6124),
    chiliSeed: paint('plaster', 0xf5d678),
    aniseDark: paint('ashlar', 0x472512),
    aniseRim: paint('glaze', 0x734122),
    lotusBase: paint('glaze', 0xc99c6d),
    lotusEdge: paint('glaze', 0x8f5b30),
    bokStalk: paint('plaster', 0xdce6c8),
    bokLeaf: paint('silk', 0x246b2c),
    bokBright: paint('silk', 0x3e913d),
    gingerGold: paint('plaster', 0xe8c96b),
  };

  const cx = 27.5;
  const cz = 27.5;

  // 1. Heavy dark-crimson stoneware stew pot, bronze straps & twin lion-ring handles
  stampStewPot(g, cx, cz, pal, isLod1);

  // 2. Deep glossy spiced crimson-mahogany braised broth
  stampBraisedBroth(g, cx, cz, pal, isLod1);

  // 3. Five chunky seared wyvern-tail meat medallions mounded in the broth
  const medallions = [
    [22, 23, 17, 0.35],
    [33, 22, 17, -0.42],
    [28, 30, 17, 0.18],
    [19, 32, 16, -0.25],
    [36, 31, 16, 0.60],
  ];
  for (const [mx, mz, my, ang] of medallions) {
    stampWyvernMedallion(g, mx, mz, my, ang, pal, isLod1);
  }

  // 4. Three braised lotus-root slices
  stampLotusRootSlice(g, 27, 15, 18, pal);
  stampLotusRootSlice(g, 15, 25, 18, pal);
  stampLotusRootSlice(g, 38, 22, 18, pal);

  // 5. Three crisp baby bok-choy greens tucked along the outer broth rim
  stampBabyBokChoy(g, 17, 38, -0.55, pal);
  stampBabyBokChoy(g, 36, 39, -2.35, pal);
  stampBabyBokChoy(g, 20, 14, 0.95, pal);

  // 6. Blistered whole red chili peppers curving atop the broth
  const chilies = [
    [[23, 18, 19], [27, 19, 18], [31, 18, 20]],
    [[22, 18, 35], [26, 19, 37], [30, 18, 36]],
    [[37, 18, 26], [40, 19, 28], [41, 18, 32]],
  ];
  for (const pts of chilies) {
    strand(g, pts, pal.chiliRed, 0.8);
    g.set(Math.round(pts[1][0]), Math.round(pts[1][1] + 1), Math.round(pts[1][2]), pal.chiliBlister(pts[1][0], pts[1][1], pts[1][2]));
    g.set(Math.round(pts[0][0]), Math.round(pts[0][1]), Math.round(pts[0][2]), pal.chiliStem(pts[0][0], pts[0][1], pts[0][2]));
  }

  // 7. Two woody star anise pods floating visibly in the spiced broth
  stampStarAnisePod(g, 29, 25, 18, pal);
  stampStarAnisePod(g, 33, 15, 18, pal);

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
    "id": "c6_feast_red_braised_wyvern_stew_broth_cavity",
    "kind": "culinary_broth_cavity",
    "fluidRole": "culinary_broth_cavity",
    "closedShell": true,
    "initialMass": 0,
    "capacityLiters": 2.845,
    "floorY": 0.024,
    "rimY": 0.112,
    "innerBoundsM": {
      "min": [
        -0.104,
        0.024,
        -0.099
      ],
      "max": [
        0.104,
        0.112,
        0.099
      ]
    },
    "fillPort": {
      "localPos": [
        0,
        0.112,
        0
      ],
      "normal": [
        0,
        1,
        0
      ],
      "radiusM": 0.084
    },
    "pourPort": {
      "localPos": [
        0.094,
        0.112,
        0
      ],
      "normal": [
        0.707,
        0.707,
        0
      ],
      "radiusM": 0.035
    }
  }),
]);
