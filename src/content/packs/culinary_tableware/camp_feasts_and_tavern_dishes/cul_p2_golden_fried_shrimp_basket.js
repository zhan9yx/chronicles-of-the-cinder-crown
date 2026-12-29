/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/cul_p2_golden_fried_shrimp_basket.js
 * Pack: pack_c6_camp_feasts_and_tavern_dishes
 * Tavern golden fried shrimp basket: oval woven rattan/willow snack basket grounded flat
 * at gy = 0, lined with checkered red-and-cream linen parchment paper peeking over the rim,
 * overflowing mound of 7 crispy golden-amber battered fried jumbo shrimp with bright coral
 * tail fans sticking outward, small ceramic ramekin of creamy tartar-herb dipping sauce
 * nestled on one side, two fresh lemon wedges, and curly parsley sprigs.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_feast_golden_fried_shrimp_basket';

export const spec = Object.freeze({
  id: entryId,
  name: '金酥炸虾篮',
  category: 'small_prop',
  subCategory: 'culinary_feast',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.096 }),
  serving: Object.freeze({ portions: 2, style: 'shared_basket' }),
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
        sizeM: Object.freeze([0.30, 0.14, 0.24]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.30, 0.14, 0.24]),
      }),
    ]),
  }),
});

const VS = 0.006;
const GRID_W = 50;
const GRID_H = 24;
const GRID_D = 42;
const CX = 25;
const CZ = 21;

function hash2D(x, z, seed) {
  let h = ((Math.round(x) * 374761393) ^ (Math.round(z) * 668265263) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Evaluates classic tavern red-and-cream gingham parchment color at (x, y, z).
 */
function ginghamColor(pal, x, y, z) {
  const gx = Math.floor((x + y) / 2);
  const gz = Math.floor((z + y) / 2);
  const rx = ((gx % 2) + 2) % 2;
  const rz = ((gz % 2) + 2) % 2;
  if (rx === 0 && rz === 0) return pal.linenCream(x, y, z);
  if (rx === 1 && rz === 1) return pal.linenRed(x, y, z);
  return pal.linenPink(x, y, z);
}

/**
 * Builds the flat grounded oval woven rattan/willow tavern snack basket
 * (gy = 0..10, bufMinY = 0) with woven rib texture and braided upper rim.
 */
function buildWovenBasket(g, pal) {
  // Strictly flat grounded oval wicker base (gy = 0..1)
  for (let y = 0; y <= 1; y += 1) {
    const rx = y === 0 ? 18.2 : 18.8;
    const rz = y === 0 ? 13.4 : 14.0;
    for (let dz = -15; dz <= 15; dz += 1) {
      for (let dx = -20; dx <= 20; dx += 1) {
        if (Math.hypot(dx / rx, dz / rz) > 1.0) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const weave = ((Math.floor(dx / 2) + Math.floor(dz / 2)) & 1) === 0;
        const col = y === 0
          ? pal.willowDark(x, y, z)
          : weave ? pal.willowMid(x, y, z) : pal.willowDark(x, y, z);
        g.set(x, y, z, col);
      }
    }
  }

  // Flared woven rattan walls (gy = 2..10)
  for (let y = 2; y <= 10; y += 1) {
    const t = (y - 2) / 8;
    const rOutX = 19.2 + t * 4.0;
    const rOutZ = 14.4 + t * 3.4;
    const rInX = 17.5 + t * 3.8;
    const rInZ = 12.8 + t * 3.2;
    const isRim = y >= 9;

    for (let dz = -19; dz <= 19; dz += 1) {
      for (let dx = -24; dx <= 24; dx += 1) {
        const dOut = Math.hypot(dx / rOutX, dz / rOutZ);
        const dIn = Math.hypot(dx / rInX, dz / rInZ);
        if (dOut > 1.0 || dIn < 1.0) continue;

        const x = CX + dx;
        const z = CZ + dz;
        const theta = Math.atan2(dz, dx);
        const stake = Math.floor(((theta + Math.PI) / (Math.PI * 2)) * 28);
        const over = ((stake + Math.floor(y / 2)) & 1) === 0;

        let col;
        if (isRim) {
          const braid = ((stake + y) & 1) === 0;
          col = braid ? pal.willowBright(x, y, z) : pal.willowMid(x, y, z);
        } else if (y % 2 === 0) {
          col = over ? pal.willowBright(x, y, z) : pal.willowDark(x, y, z);
        } else {
          col = over ? pal.willowMid(x, y, z) : pal.willowDark(x, y, z);
        }
        g.set(x, y, z, col);
      }
    }
  }

  // Braided willow side ear handles at left and right ends (gy = 9..11)
  for (const side of [-1, 1]) {
    const xIn = CX + side * 22;
    const xOut = CX + side * 24;
    strand(
      g,
      [
        [xIn, 9, CZ - 4],
        [xOut, 11, CZ - 2],
        [xOut, 11, CZ + 2],
        [xIn, 9, CZ + 4],
      ],
      pal.willowBright,
      0
    );
  }
}

/**
 * Lines the interior of the woven basket with checkered red-and-cream linen
 * parchment paper that crinkles and peeks organically above the willow rim.
 */
function buildParchmentLiner(g, pal) {
  // Inner parchment floor at gy = 2
  for (let dz = -13; dz <= 13; dz += 1) {
    for (let dx = -18; dx <= 18; dx += 1) {
      if (Math.hypot(dx / 17.6, dz / 12.8) > 1.0) continue;
      const x = CX + dx;
      const z = CZ + dz;
      g.set(x, 2, z, ginghamColor(pal, x, 2, z), 'fabric');
    }
  }

  // Rising inner parchment wall with 4 crinkled peaks draping over the rim (gy = 3..14)
  for (let y = 3; y <= 14; y += 1) {
    const t = Math.min(1, (y - 2) / 8);
    const baseR = y <= 10 ? 0.0 : (y - 10) * 0.45;
    const rOutX = 17.9 + t * 3.9 + baseR;
    const rOutZ = 13.1 + t * 3.3 + baseR;
    const rInX = rOutX - 1.15;
    const rInZ = rOutZ - 1.15;

    for (let dz = -19; dz <= 19; dz += 1) {
      for (let dx = -24; dx <= 24; dx += 1) {
        const dOut = Math.hypot(dx / rOutX, dz / rOutZ);
        const dIn = Math.hypot(dx / rInX, dz / rInZ);
        if (dOut > 1.0 || dIn < 1.0) continue;

        const theta = Math.atan2(dz, dx);
        // 4 natural folded parchment paper corners rising above the basket rim
        const cornerPeak = 11.4 + 2.6 * Math.pow(Math.abs(Math.sin(2 * theta - 0.35)), 1.6);
        if (y > cornerPeak) continue;

        const x = CX + dx;
        const z = CZ + dz;
        g.set(x, y, z, ginghamColor(pal, x, y, z), 'fabric');
      }
    }
  }
}

/**
 * Sculpts the small glazed ceramic ramekin filled with creamy tartar-herb
 * dipping sauce nestled on the right side of the basket.
 */
function buildTartarRamekin(g, pal, isLod1) {
  const rx = CX + 13;
  const rz = CZ + 2;

  // Solid ceramic ramekin base & fluted walls (gy = 3..10)
  lathe(
    g,
    rx,
    rz,
    [
      [3, 4.3],
      [4, 4.6],
      [6, 4.9],
      [9, 5.2],
      [10, 5.3],
    ],
    pal.ramekinWhite,
    'glaze'
  );

  // Subtle cobalt-navy ceramic glaze accent ring around the ramekin lip at gy = 10
  for (let dz = -6; dz <= 6; dz += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r >= 4.2 && r <= 5.4) {
        g.set(rx + dx, 10, rz + dz, pal.ramekinTrim(rx + dx, 10, rz + dz), 'glaze');
      }
    }
  }

  // Creamy glossy tartar-herb dipping sauce filling (gy = 9..11)
  g.ellipsoid(rx, 9.8, rz, 4.1, 1.15, 4.1, pal.tartarCream, 'glaze');
  g.ellipsoid(rx - 0.4, 10.6, rz - 0.3, 2.3, 0.75, 2.3, pal.tartarHighlight, 'glaze');

  // Fine dill, chive & caper herb flecks stirred into the tartar sauce (LOD0 only)
  if (!isLod1) {
    const flecks = [
      [rx - 2, 11, rz - 1],
      [rx + 1, 11, rz + 2],
      [rx, 11, rz - 2],
      [rx + 2, 10, rz - 1],
      [rx - 1, 11, rz + 1],
      [rx - 2, 10, rz + 2],
      [rx + 2, 10, rz + 1],
    ];
    for (let i = 0; i < flecks.length; i += 1) {
      const [fx, fy, fz] = flecks[i];
      g.set(fx, fy, fz, i % 2 === 0 ? pal.herbBright(fx, fy, fz) : pal.herbDark(fx, fy, fz), 'foliage');
    }
  }
}

/**
 * Sculpts one crispy golden-amber battered fried jumbo shrimp along a C-curved
 * 3D spine with a splayed bright coral-red tail fan sticking outward.
 */
function stampFriedShrimp(g, pal, cfg, isLod1) {
  const { cx, cy, cz, yaw, tiltY, arcScale, tailFlip } = cfg;
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);

  // Local to world transform helper
  const toWorld = (lx, ly, lz) => [
    cx + lx * cosY - lz * sinY,
    cy + ly + lx * tiltY,
    cz + lx * sinY + lz * cosY,
  ];

  // Curved C-shaped shrimp torso (11 overlapping battered segments from head to tail base)
  const segs = 11;
  let prevTail = null;
  let lastTail = null;
  for (let i = 0; i <= segs; i += 1) {
    const t = i / segs;
    // C-curve arc in local XZ plane
    const angle = -0.95 + t * 2.55;
    const radArc = 4.6 * arcScale;
    const lx = Math.cos(angle) * radArc;
    const lz = Math.sin(angle) * radArc * tailFlip;
    const ly = Math.sin(t * Math.PI) * 1.45;

    const [wx, wy, wz] = toWorld(lx, ly, lz);
    // Plump shoulder tapering smoothly down to tail peduncle
    const bodyR = (2.45 - t * 1.35) * (0.94 + 0.08 * Math.sin(i * 1.9));
    const colFn = t > 0.72
      ? pal.batterToasted
      : i % 3 === 0
        ? pal.batterHighlight
        : pal.batterGolden;

    g.ellipsoid(wx, wy, wz, bodyR, bodyR * 0.88, bodyR, colFn, 'plaster');

    // Extra crispy panko batter crumbs along upper curve (LOD0 only)
    if (!isLod1 && i > 0 && i < segs && i % 2 === 0) {
      const crX = Math.round(wx + (i % 4 === 0 ? 1 : -1));
      const crY = Math.round(wy + bodyR * 0.9);
      const crZ = Math.round(wz);
      if (crY < GRID_H - 1) {
        g.set(crX, crY, crZ, i % 4 === 0 ? pal.batterHighlight(crX, crY, crZ) : pal.batterCrisp(crX, crY, crZ), 'plaster');
      }
    }

    if (i === segs - 1) prevTail = [wx, wy, wz];
    if (i === segs) lastTail = [wx, wy, wz];
  }

  // Bright coral-red butterfly tail fan sticking outward from last segment
  const dirX = lastTail[0] - prevTail[0];
  const dirY = lastTail[1] - prevTail[1] + 0.45;
  const dirZ = lastTail[2] - prevTail[2];
  const len = Math.max(0.001, Math.hypot(dirX, dirY, dirZ));
  const ux = dirX / len;
  const uy = dirY / len;
  const uz = dirZ / len;
  // Horizontal perpendicular vector for dual tail flukes
  const px = -uz;
  const pz = ux;

  // Tail peduncle collar in bright coral-orange
  g.ellipsoid(lastTail[0] + ux * 0.9, lastTail[1] + uy * 0.9, lastTail[2] + uz * 0.9, 1.05, 0.85, 1.05, pal.tailCoral, 'scale');

  // Two splayed coral-red butterfly tail fan blades
  for (const s of [-1, 1]) {
    const tipX = lastTail[0] + ux * 3.6 + px * s * 1.8;
    const tipY = Math.min(GRID_H - 2, lastTail[1] + uy * 3.2 + 0.7);
    const tipZ = lastTail[2] + uz * 3.6 + pz * s * 1.8;
    strand(
      g,
      [
        [lastTail[0] + ux * 1.0, lastTail[1] + uy * 1.0, lastTail[2] + uz * 1.0],
        [lastTail[0] + ux * 2.3 + px * s * 0.9, lastTail[1] + uy * 2.1 + 0.35, lastTail[2] + uz * 2.3 + pz * s * 0.9],
        [tipX, tipY, tipZ],
      ],
      s > 0 ? pal.tailBright : pal.tailCoral,
      0.55,
      'scale'
    );
  }
}

/**
 * Builds the overflowing mound of 7 crispy golden-amber battered fried jumbo
 * shrimp with bright coral tail fans sticking outward across the basket.
 */
function buildFriedShrimpMound(g, pal, isLod1) {
  // Supportive crispy golden bed under the lower shrimp layer (gy = 3..7)
  g.ellipsoid(CX - 5, 5.2, CZ, 11.2, 2.5, 9.2, pal.batterToasted, 'plaster');
  g.ellipsoid(CX - 6, 7.2, CZ - 1, 9.2, 2.2, 7.4, pal.batterGolden, 'plaster');

  // 7 distinct jumbo fried shrimp: 4 lower-tier + 3 upper-tier hero shrimp
  const shrimps = [
    // Lower tier (gy = 8..11)
    { cx: CX - 10, cy: 9.0, cz: CZ - 5, yaw: 2.35, tiltY: 0.12, arcScale: 1.02, tailFlip: 1 },
    { cx: CX - 11, cy: 9.2, cz: CZ + 4, yaw: -2.2, tiltY: 0.1, arcScale: 1.0, tailFlip: -1 },
    { cx: CX - 1, cy: 8.8, cz: CZ - 6, yaw: 0.95, tiltY: 0.14, arcScale: 0.98, tailFlip: -1 },
    { cx: CX - 2, cy: 9.0, cz: CZ + 6, yaw: -1.15, tiltY: 0.12, arcScale: 1.0, tailFlip: 1 },
    // Upper hero tier (gy = 13..16)
    { cx: CX - 8, cy: 13.4, cz: CZ - 1, yaw: 2.75, tiltY: 0.18, arcScale: 1.04, tailFlip: 1 },
    { cx: CX - 2, cy: 13.8, cz: CZ + 1, yaw: -0.35, tiltY: 0.16, arcScale: 1.02, tailFlip: -1 },
    { cx: CX - 5, cy: 15.8, cz: CZ - 2, yaw: 1.45, tiltY: 0.15, arcScale: 0.96, tailFlip: 1 },
  ];

  for (const s of shrimps) {
    stampFriedShrimp(g, pal, s, isLod1);
  }

  // Scattered loose golden panko crumbs on the parchment floor (LOD0 only)
  if (!isLod1) {
    for (let dz = -10; dz <= 10; dz += 2) {
      for (let dx = -14; dx <= 8; dx += 2) {
        const x = CX + dx;
        const z = CZ + dz;
        if (hash2D(x, z, 59) < 0.84) continue;
        for (let y = 16; y >= 6; y -= 1) {
          if (g.isSolid(x, y, z) && !g.isSolid(x, y + 1, z) && y + 1 < GRID_H - 1) {
            g.set(x, y + 1, z, pal.batterCrisp(x, y + 1, z), 'plaster');
            break;
          }
        }
      }
    }
  }
}

/**
 * Sculpts two fresh lemon wedges and curly parsley sprigs tucked beside the
 * ramekin and fried shrimp mound.
 */
function buildLemonWedgesAndParsley(g, pal, isLod1) {
  // Helper to stamp a curved yellow lemon wedge with pith & glossy pulp
  const stampLemonWedge = (lx, ly, lz, yaw) => {
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    for (let u = -3.4; u <= 3.4; u += 0.7) {
      const arcR = Math.sqrt(Math.max(0, 12.2 - u * u));
      for (let v = 0; v <= arcR; v += 0.75) {
        for (let h = -1.2; h <= 1.4; h += 0.8) {
          // Wedge cross-section narrows toward top spine
          if (v < 0.8 && h > 0.6) continue;
          const wx = Math.round(lx + u * cosY - v * sinY);
          const wy = Math.round(ly + h + v * 0.22);
          const wz = Math.round(lz + u * sinY + v * cosY);
          if (wy < 3 || wy >= GRID_H - 1) continue;

          const distFromRind = arcR - v;
          if (distFromRind < 0.85) {
            g.set(wx, wy, wz, pal.lemonRind(wx, wy, wz), 'foliage');
          } else if (distFromRind < 1.55) {
            g.set(wx, wy, wz, pal.lemonPith(wx, wy, wz), 'plaster');
          } else {
            g.set(wx, wy, wz, pal.lemonPulp(wx, wy, wz), 'glaze');
          }
        }
      }
    }
  };

  // Two lemon wedges tucked beside the ramekin (back-right & front-right)
  stampLemonWedge(CX + 9, 9.2, CZ - 8, 0.55);
  stampLemonWedge(CX + 6, 9.4, CZ + 9, -0.75);

  // Curly green parsley sprigs tucked into the shrimp mound & next to the ramekin
  const sprigs = [
    {
      stem: [
        [CX + 5, 9, CZ - 2],
        [CX + 7, 11, CZ - 3],
        [CX + 8, 12, CZ - 4],
      ],
      clusters: [
        [CX + 7, 12, CZ - 3, 1.5],
        [CX + 8, 13, CZ - 5, 1.3],
      ],
    },
    {
      stem: [
        [CX - 1, 13, CZ + 4],
        [CX + 1, 14, CZ + 5],
        [CX + 3, 15, CZ + 5],
      ],
      clusters: [
        [CX + 1, 15, CZ + 5, 1.4],
        [CX + 3, 15, CZ + 6, 1.2],
      ],
    },
  ];

  for (const sp of sprigs) {
    strand(g, sp.stem, pal.herbDark, 0, 'foliage');
    for (const [px, py, pz, pr] of sp.clusters) {
      g.ellipsoid(px, py, pz, pr, 1.0, pr, pal.herbMid, 'foliage');
      g.set(px, py + 1, pz, pal.herbBright(px, py + 1, pz), 'foliage');
      if (!isLod1) {
        g.set(px + 1, py + 1, pz - 1, pal.herbBright(px + 1, py + 1, pz - 1), 'foliage');
        g.set(px - 1, py + 1, pz + 1, pal.herbDark(px - 1, py + 1, pz + 1), 'foliage');
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  g.materialKeys = ['thatch'];
  g._matIndexByKey = new Map([['thatch', 1]]);

  const pal = {
    willowMid: paint('thatch', 0xb37b3e),
    willowDark: paint('thatch', 0x825122),
    willowBright: paint('thatch', 0xd19d5a),

    linenCream: paint('silk', 0xf7efe0),
    linenRed: paint('silk', 0xbd2c26),
    linenPink: paint('silk', 0xd97068),

    ramekinWhite: paint('glaze', 0xf5f0e6),
    ramekinTrim: paint('glaze', 0x3b5c7a),
    tartarCream: paint('glaze', 0xf2ebd4),
    tartarHighlight: paint('glaze', 0xfcf9ed),

    batterGolden: paint('plaster', 0xdc8e26),
    batterHighlight: paint('plaster', 0xf2ba49),
    batterToasted: paint('plaster', 0xb36414),
    batterCrisp: paint('plaster', 0xc9781c),

    tailCoral: paint('scale', 0xe04832),
    tailBright: paint('scale', 0xf56d4c),

    lemonRind: paint('plaster', 0xf0cc29),
    lemonPith: paint('plaster', 0xf7f2e1),
    lemonPulp: paint('glaze', 0xfae678),

    herbDark: paint('silk', 0x245e1e),
    herbMid: paint('silk', 0x388c2f),
    herbBright: paint('silk', 0x5cc24a),
  };

  // 1. Flat grounded oval woven rattan/willow snack basket (gy = 0)
  buildWovenBasket(g, pal);

  // 2. Checkered red-and-cream linen parchment paper liner peeking over the rim
  buildParchmentLiner(g, pal);

  // 3. Small ceramic ramekin of creamy tartar-herb dipping sauce
  buildTartarRamekin(g, pal, isLod1);

  // 4. Mound of 7 crispy golden-amber battered fried jumbo shrimp with coral tails
  buildFriedShrimpMound(g, pal, isLod1);

  // 5. Two lemon wedges and curly parsley sprigs
  buildLemonWedgesAndParsley(g, pal, isLod1);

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
