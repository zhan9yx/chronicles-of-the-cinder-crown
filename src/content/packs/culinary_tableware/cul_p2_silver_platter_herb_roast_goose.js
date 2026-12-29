/**
 * @file src/content/packs/culinary_tableware/cul_p2_silver_platter_herb_roast_goose.js
 * Pack: pack_c2_culinary_tableware_feasts
 * Grand banquet silver oval platter with flat grounded embossed foot ring,
 * scalloped beaded rim, and cast-silver scroll handles; whole gleaming
 * chestnut-gold roast goose with crispy glazed breast, tucked wings, upturned
 * legs with pleated paper frills, carved chestnut-herb stuffing spilling from
 * the cavity, surrounded by glazed roasted apples, ruby cranberries, golden
 * baby potatoes, and fresh sage and parsley leaves.
 */

import {
  finish,
  grid,
  lathe,
  paint,
  strand,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c5_cul_silver_platter_herb_roast_goose';

export const spec = Object.freeze({
  id: entryId,
  name: '银盘香草烤鹅',
  category: 'small_prop',
  subCategory: 'culinary_feast',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.132 }),
  serving: Object.freeze({ portions: 6, style: 'shared_platter' }),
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
        sizeM: Object.freeze([0.48, 0.20, 0.34]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.48, 0.20, 0.34]),
      }),
    ]),
  }),
});

const VS = 0.006;
const GRID_W = 80;
const GRID_H = 36;
const GRID_D = 56;
const CX = 40;
const CZ = 28;

/**
 * Sweeps a smooth organic volume along control points `[x, y, z, rx, ry, rz]`.
 */
function sweepOrganic(g, samples, colorFn, matKey = 1) {
  for (let i = 0; i < samples.length - 1; i += 1) {
    const a = samples[i];
    const b = samples[i + 1];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(2, Math.ceil(dist * 1.65));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const x = a[0] + (b[0] - a[0]) * t;
      const y = a[1] + (b[1] - a[1]) * t;
      const z = a[2] + (b[2] - a[2]) * t;
      const rx = a[3] + (b[3] - a[3]) * t;
      const ry = a[4] + (b[4] - a[4]) * t;
      const rz = a[5] + (b[5] - a[5]) * t;
      g.ellipsoid(x, y, z, rx, ry, rz, colorFn, matKey);
    }
  }
}

/**
 * Builds an ornate embossed banquet silver oval platter with a strictly flat
 * grounded foot ring at gy = 0, scalloped beaded rim, and twin cast-silver
 * scroll handles at -X and +X.
 */
function buildSilverPlatter(g, silverBright, silverMid, silverDeep, isLod1) {
  // Strictly flat grounded embossed foot ring at gy = 0 (groundOffsetY = 0)
  for (let dz = -19; dz <= 19; dz += 1) {
    for (let dx = -27; dx <= 27; dx += 1) {
      const outR = (dx * dx) / (25.8 * 25.8) + (dz * dz) / (17.2 * 17.2);
      const inR = (dx * dx) / (21.2 * 21.2) + (dz * dz) / (13.4 * 13.4);
      if (outR <= 1 && inR >= 1) {
        const gadroon = ((Math.round(Math.atan2(dz, dx) * 14) & 1) === 0);
        g.set(CX + dx, 0, CZ + dz, gadroon ? silverMid : silverDeep, 'metal');
      }
    }
  }

  // Solid platter underbelly & floor (gy = 1..2)
  g.ellipsoid(CX, 1, CZ, 27.6, 0.55, 18.6, silverDeep, 'metal');
  g.ellipsoid(CX, 2, CZ, 30.2, 0.55, 20.5, silverMid, 'metal');

  // Curved rising cavetto walls & wide scalloped baroque rim (gy = 3..5)
  const wallTiers = [
    { y: 3, rx: 32.0, rz: 21.8, irx: 26.2, irz: 17.2, scallop: 0.015 },
    { y: 4, rx: 33.8, rz: 23.2, irx: 27.4, irz: 18.0, scallop: 0.022 },
    { y: 5, rx: 35.2, rz: 24.4, irx: 28.2, irz: 18.6, scallop: 0.028 },
  ];

  for (const tier of wallTiers) {
    const xSpan = Math.ceil(tier.rx * 1.05) + 1;
    const zSpan = Math.ceil(tier.rz * 1.05) + 1;
    for (let dz = -zSpan; dz <= zSpan; dz += 1) {
      for (let dx = -xSpan; dx <= xSpan; dx += 1) {
        const ang = Math.atan2(dz / tier.rz, dx / tier.rx);
        const mod = 1 + tier.scallop * Math.cos(16 * ang);
        const erx = tier.rx * mod;
        const erz = tier.rz * mod;
        const outR = (dx * dx) / (erx * erx) + (dz * dz) / (erz * erz);
        if (outR > 1) continue;
        const inR = (dx * dx) / (tier.irx * tier.irx) + (dz * dz) / (tier.irz * tier.irz);
        if (inR >= 1) {
          const isInnerGroove = tier.y === 5 && inR <= 1.09;
          const isOuterEdge = tier.y === 5 && outR >= 0.88;
          let col = silverMid;
          if (isOuterEdge) {
            col = silverBright;
          } else if (isInnerGroove) {
            col = silverDeep;
          }
          g.set(CX + dx, tier.y, CZ + dz, col, 'metal');
        }
      }
    }
  }

  // Raised scalloped rim lip (gy = 6): continuous trim + fine silver beads in LOD0 only
  const rimSteps = isLod1 ? 120 : 220;
  for (let i = 0; i < rimSteps; i += 1) {
    const a = (i / rimSteps) * Math.PI * 2;
    const mod = 1 + 0.028 * Math.cos(16 * a);
    const x = Math.round(CX + Math.cos(a) * 34.8 * mod);
    const z = Math.round(CZ + Math.sin(a) * 24.0 * mod);
    const col = i % 2 === 0 ? silverBright : silverMid;
    g.set(x, 6, z, col, 'metal');

    // Fine embossed pearl beading & inner rim chasing (LOD0 only)
    if (!isLod1 && i % 4 === 0) {
      const bx = Math.round(CX + Math.cos(a) * 35.4 * mod);
      const bz = Math.round(CZ + Math.sin(a) * 24.5 * mod);
      g.set(bx, 6, bz, 0xe8edf2, 'metal');
      if (i % 8 === 0) {
        g.set(bx, 7, bz, 0xd9e0e7, 'metal');
      }
    }
  }

  // Embossed silver cartouche medallions at front and back rim centers
  lathe(g, CX, CZ + 24, [[5, 1.8], [6, 1.4], [7, 0.9]], silverBright, 'metal');
  lathe(g, CX, CZ - 24, [[5, 1.8], [6, 1.4], [7, 0.9]], silverBright, 'metal');

  // Cast-silver scroll handles at -X and +X ends
  for (const side of [-1, 1]) {
    const baseX = CX + side * 34.5;
    // Upper and lower C-scroll arms meeting at a raised central crest
    for (const zDir of [-1, 1]) {
      strand(
        g,
        [
          [baseX - side * 0.5, 5.2, CZ + zDir * 7.8],
          [baseX + side * 1.8, 5.8, CZ + zDir * 6.5],
          [baseX + side * 3.4, 6.8, CZ + zDir * 4.2],
          [baseX + side * 4.0, 7.6, CZ + zDir * 1.6],
          [baseX + side * 4.2, 8.0, CZ],
        ],
        silverBright,
        0.75,
        'metal'
      );
      // Inner curled volute tip
      strand(
        g,
        [
          [baseX + side * 2.2, 6.0, CZ + zDir * 5.2],
          [baseX + side * 1.4, 6.4, CZ + zDir * 3.6],
          [baseX + side * 2.2, 6.8, CZ + zDir * 2.6],
        ],
        silverDeep,
        0.45,
        'metal'
      );
    }
    // Central acanthus shell clasp on the scroll handle crest
    lathe(
      g,
      Math.round(baseX + side * 4.0),
      CZ,
      [[6, 1.6], [7, 1.9], [8, 1.4], [9, 0.8]],
      silverBright,
      'metal'
    );
  }
}

/**
 * Fills the recessed silver platter well with gleaming herb-infused roast goose jus.
 */
function buildPanJusPool(g, jusDark, jusWarm, isLod1) {
  for (let dz = -19; dz <= 19; dz += 1) {
    for (let dx = -29; dx <= 29; dx += 1) {
      const r2 = (dx * dx) / (27.8 * 27.8) + (dz * dz) / (18.2 * 18.2);
      if (r2 > 1) continue;
      const x = CX + dx;
      const z = CZ + dz;
      const rimGlow = r2 > 0.76;
      g.set(x, 3, z, jusDark, 'glaze');
      g.set(x, 4, z, rimGlow ? jusWarm : jusDark, 'glaze');
    }
  }

  // Glossy golden rendered-fat droplets & peppercorn flecks on jus surface (LOD0 only)
  if (!isLod1) {
    const droplets = [
      [18, 22], [22, 37], [28, 15], [35, 42], [44, 14],
      [51, 41], [58, 20], [60, 33], [54, 16], [26, 17],
      [42, 43], [49, 15], [20, 34], [57, 37], [31, 41],
    ];
    for (let i = 0; i < droplets.length; i += 1) {
      const [x, z] = droplets[i];
      g.set(x, 4, z, i % 3 === 0 ? 0x915726 : 0x6b3a16, 'glaze');
    }
  }
}

/**
 * Stamps a pleated white paper frill (manchette) with a crimson and gold twine
 * collar around the upturned bone end of a roast goose leg.
 */
function buildPaperFrill(g, bx, by, bz, dirX, dirY, dirZ) {
  const len = Math.hypot(dirX, dirY, dirZ) || 1;
  const ux = dirX / len;
  const uy = dirY / len;
  const uz = dirZ / len;

  // Exposed bone knuckle & crimson/gold twine collar
  g.ellipsoid(bx, by, bz, 1.35, 1.35, 1.35, 0x9c2628, 'plaster');
  g.ellipsoid(bx + ux * 0.9, by + uy * 0.9, bz + uz * 0.9, 1.25, 1.25, 1.25, 0xd8a840, 'metal');

  const paperLight = 0xf8f3ea;
  const paperShade = 0xe2d8c5;

  const refX = Math.abs(uy) < 0.85 ? 0 : 1;
  const refY = Math.abs(uy) < 0.85 ? 1 : 0;
  const refZ = 0;
  let vx = uy * refZ - uz * refY;
  let vy = uz * refX - ux * refZ;
  let vz = ux * refY - uy * refX;
  const vLen = Math.hypot(vx, vy, vz) || 1;
  vx /= vLen;
  vy /= vLen;
  vz /= vLen;
  const wx = uy * vz - uz * vy;
  const wy = uz * vx - ux * vz;
  const wz = ux * vy - uy * vx;

  for (let step = 1; step <= 4; step += 1) {
    const cx = bx + ux * (1.2 + step * 0.9);
    const cy = by + uy * (1.2 + step * 0.9);
    const cz = bz + uz * (1.2 + step * 0.9);
    const rad = 1.25 + step * 0.52;
    const ringSamples = 14;
    for (let k = 0; k < ringSamples; k += 1) {
      const ang = (k / ringSamples) * Math.PI * 2;
      const flute = step === 4 ? (k % 2 === 0 ? 1.2 : 0.82) : 1.0;
      const px = cx + (vx * Math.cos(ang) + wx * Math.sin(ang)) * rad * flute;
      const py = cy + (vy * Math.cos(ang) + wy * Math.sin(ang)) * rad * flute;
      const pz = cz + (vz * Math.cos(ang) + wz * Math.sin(ang)) * rad * flute;
      g.set(px, py, pz, k % 2 === 0 ? paperLight : paperShade, 'fabric');
    }
  }
}

/**
 * Sculpts the whole gleaming chestnut-gold roast goose with crispy glazed
 * breast, tucked wings, upturned legs with paper frills, and carved
 * chestnut-herb stuffing spilling slightly from the rear cavity.
 */
function buildRoastGoose(g, isLod1) {
  const skinGlazeLight = paint('glaze', 0xdc882e);
  const skinGlazeMid = paint('glaze', 0xb65d1a);
  const skinDeep = paint('glaze', 0x7d3711);
  const skinCrisp = paint('glaze', 0x5c240b);

  const gooseSkin = (x, y, z) => {
    if (y >= 18) return skinGlazeLight(x, y, z);
    if (y >= 11) return skinGlazeMid(x, y, z);
    return skinDeep(x, y, z);
  };

  // Plump broad banquet roast goose body (larger & longer than pheasant)
  sweepOrganic(
    g,
    [
      [23, 9.2, CZ, 4.6, 4.8, 6.2],
      [29, 11.4, CZ, 7.2, 6.6, 8.8],
      [37, 13.4, CZ, 9.2, 8.0, 10.4],
      [45, 13.0, CZ, 8.6, 7.5, 9.6],
      [52, 11.0, CZ, 6.2, 5.8, 7.2],
      [56, 8.8, CZ, 3.6, 3.6, 4.4],
    ],
    gooseSkin,
    'glaze'
  );

  // High gleaming basted breast keel crown (peaks around gy = 22 -> 0.132m)
  sweepOrganic(
    g,
    [
      [33, 18.0, CZ, 4.2, 2.8, 5.6],
      [40, 19.4, CZ, 5.2, 3.1, 6.2],
      [46, 18.4, CZ, 4.2, 2.7, 5.2],
    ],
    (x, y, z) => (y >= 21 ? 0xeba849 : skinGlazeLight(x, y, z)),
    'glaze'
  );

  // Subtle crispy roasted skin scoring & basted herb butter flecks across breast
  for (let i = 0; i < 4; i += 1) {
    const sx = 34 + i * 4;
    strand(
      g,
      [
        [sx, 19.5, CZ - 4.5],
        [sx + 1, 21.6, CZ],
        [sx, 19.5, CZ + 4.5],
      ],
      0x994815,
      0,
      'glaze'
    );
  }

  // Tucked roasted wings folded tightly along both flanks
  for (const side of [-1, 1]) {
    sweepOrganic(
      g,
      [
        [49, 11.2, CZ + side * 8.8, 3.5, 3.0, 2.6],
        [43, 10.0, CZ + side * 10.8, 4.8, 2.9, 2.5],
        [36, 8.6, CZ + side * 10.9, 4.0, 2.3, 2.1],
        [31, 7.4, CZ + side * 9.5, 2.4, 1.6, 1.6],
      ],
      (x, y, z) => (x <= 35 ? skinCrisp(x, y, z) : gooseSkin(x, y, z)),
      'glaze'
    );
  }

  // Plump thighs & upturned legs sweeping upward at the tail end
  for (const side of [-1, 1]) {
    sweepOrganic(
      g,
      [
        [31, 10.2, CZ + side * 8.6, 5.0, 4.2, 4.2],
        [26, 12.2, CZ + side * 7.2, 3.8, 3.4, 3.3],
        [23, 15.6, CZ + side * 5.2, 2.4, 2.3, 2.3],
        [20.5, 19.2, CZ + side * 4.2, 1.6, 1.6, 1.6],
      ],
      (x, y, z) => (y >= 17 ? skinCrisp(x, y, z) : gooseSkin(x, y, z)),
      'glaze'
    );
    // Upturned paper frills (manchettes) crowning each leg bone tip
    buildPaperFrill(
      g,
      20.2,
      19.8,
      CZ + side * 4.0,
      -0.48,
      0.84,
      side * 0.24
    );
  }

  // Carved open cavity rim at -X tail end + chestnut-herb stuffing spilling out
  const stuffingBase = paint('plaster', 0xa87a42);
  const chestnutChunk = paint('glaze', 0x6b3a1b);

  // Dark crispy cavity rim ring
  for (let a = 0; a < 24; a += 1) {
    const ang = (a / 24) * Math.PI * 2;
    const cy = 9.0 + Math.sin(ang) * 3.8;
    const cz = CZ + Math.cos(ang) * 4.6;
    g.ellipsoid(21.5, cy, cz, 1.1, 1.1, 1.1, skinCrisp, 'glaze');
  }

  // Mound of textured chestnut-herb stuffing spilling out into the platter well
  sweepOrganic(
    g,
    [
      [22.5, 9.0, CZ, 2.6, 3.2, 4.0],
      [19.5, 7.6, CZ - 0.5, 3.2, 2.6, 4.4],
      [16.8, 6.2, CZ + 0.4, 2.8, 1.8, 3.8],
      [14.5, 5.4, CZ - 0.6, 2.0, 1.2, 2.8],
    ],
    (x, y, z) => {
      const h = ((Math.round(x) * 7 + Math.round(y) * 13 + Math.round(z) * 5) & 15);
      if (h === 0 || h === 7) return 0x4b7330; // chopped sage herb fleck
      if (h === 3 || h === 11) return chestnutChunk(x, y, z); // roasted chestnut piece
      if (h === 5 || h === 14) return 0xd9b57a; // toasted bread crumb highlight
      return stuffingBase(x, y, z);
    },
    'plaster'
  );

  // Distinct whole roasted chestnuts tumbling beside the stuffing spill
  const chestnuts = [
    [15.0, 5.8, CZ + 3.2],
    [13.4, 5.5, CZ - 2.2],
    [17.5, 6.6, CZ - 3.8],
    [18.8, 7.4, CZ + 2.8],
  ];
  for (const [cx, cy, cz] of chestnuts) {
    g.ellipsoid(cx, cy, cz, 1.35, 1.1, 1.25, chestnutChunk, 'glaze');
    if (!isLod1) {
      g.set(cx, cy + 1, cz, 0x9c6633, 'glaze');
    }
  }
}

/**
 * Arranges glazed roasted apples, golden baby potatoes, ruby cranberries,
 * and fresh sage and parsley leaves around the roast goose.
 */
function buildBanquetGarnishes(g, isLod1) {
  const appleRuby = paint('glaze', 0xb32622);
  const appleAmber = paint('glaze', 0xd65e2a);
  const potatoGold = paint('glaze', 0xd49d42);
  const potatoDeep = paint('glaze', 0xa86e24);

  // Glazed roasted apples nestled around the platter flanks
  const apples = [
    [25, 7.2, 13.5, 3.1, 2.8, 3.1],
    [46, 7.2, 13.0, 3.0, 2.7, 3.0],
    [60, 7.2, 22.5, 3.1, 2.8, 3.1],
    [59, 7.2, 34.0, 3.0, 2.7, 3.0],
    [44, 7.2, 42.5, 3.1, 2.8, 3.1],
    [25, 7.2, 42.0, 3.0, 2.7, 3.0],
  ];
  for (const [ax, ay, az, rx, ry, rz] of apples) {
    g.ellipsoid(
      ax,
      ay,
      az,
      rx,
      ry,
      rz,
      (px, py, pz) => {
        const dTop = Math.hypot(px - ax, pz - az);
        if (py >= ay + 2 && dTop < 1.6) return 0xe3b15b; // honey-glazed baked core
        if (py >= ay + 1 && dTop < 2.3) return appleAmber(px, py, pz);
        return appleRuby(px, py, pz);
      },
      'glaze'
    );
    // Dark clove / cinnamon stem at crown
    g.set(ax, ay + 3, az, 0x452616, 'timber');
    g.set(ax, ay + 4, az, 0x361d10, 'timber');
  }

  // Golden roasted baby potatoes tucked between the apples
  const potatoes = [
    [35, 6.2, 13.5, 2.6, 2.0, 2.2],
    [39, 6.0, 12.2, 2.2, 1.8, 2.0],
    [53, 6.2, 16.5, 2.5, 2.0, 2.1],
    [61, 6.2, 28.5, 2.6, 2.0, 2.3],
    [52, 6.2, 39.5, 2.5, 1.9, 2.2],
    [35, 6.2, 42.8, 2.6, 2.0, 2.2],
    [19, 6.0, 18.5, 2.4, 1.9, 2.1],
    [19, 6.0, 37.5, 2.4, 1.9, 2.1],
  ];
  for (const [px, py, pz, rx, ry, rz] of potatoes) {
    g.ellipsoid(px, py, pz, rx, ry, rz, (x, y, z) => {
      if (y >= py + 1.4 && Math.abs(x - px) <= 1) return 0xf2d899; // buttered golden split
      return y < py ? potatoDeep(x, y, z) : potatoGold(x, y, z);
    }, 'plaster');
    if (!isLod1) {
      g.set(px + 1, py + 2, pz, 0x4a7d34, 'foliage'); // tiny chopped herb fleck
    }
  }

  // Ruby cranberries scattered in jewel-like clusters (LOD0 only for clean LOD1 vertex drop)
  if (!isLod1) {
    const cranberries = [
      [15, 5.4, 21], [17, 5.5, 23], [14, 5.4, 25],
      [15, 5.4, 33], [17, 5.5, 35], [16, 5.4, 31],
      [30, 5.5, 13], [32, 5.5, 15], [42, 5.5, 14],
      [50, 5.5, 14], [56, 5.5, 19], [62, 5.5, 25],
      [62, 5.5, 31], [56, 5.5, 37], [49, 5.5, 42],
      [39, 5.5, 43], [31, 5.5, 43], [22, 5.5, 39],
      [21, 5.5, 16], [58, 5.5, 27], [47, 5.5, 40],
    ];
    for (let i = 0; i < cranberries.length; i += 1) {
      const [bx, by, bz] = cranberries[i];
      const col = i % 3 === 0 ? 0xb5182f : i % 3 === 1 ? 0x8c1022 : 0x6e0c1b;
      g.ellipsoid(bx, by, bz, 0.95, 0.85, 0.95, col, 'glaze');
    }
  }

  // Broad velvety sage leaves (silvery-green) arranged around the inner rim
  const sageLeaves = [
    [[29, 5.5, 14.5], [32, 6.2, 11.8]],
    [[41, 5.5, 14.0], [43, 6.2, 11.4]],
    [[51, 5.5, 16.0], [54, 6.2, 14.0]],
    [[57, 5.5, 25.0], [61, 6.2, 24.8]],
    [[55, 5.5, 36.5], [58, 6.2, 38.0]],
    [[40, 5.5, 41.5], [41, 6.2, 44.2]],
    [[29, 5.5, 41.0], [28, 6.2, 43.8]],
    [[18, 5.5, 21.5], [15, 6.2, 19.8]],
  ];
  for (let i = 0; i < sageLeaves.length; i += 1) {
    const [p0, p1] = sageLeaves[i];
    const steps = 4;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const lx = p0[0] + (p1[0] - p0[0]) * t;
      const ly = p0[1] + (p1[1] - p0[1]) * t;
      const lz = p0[2] + (p1[2] - p0[2]) * t;
      const rad = 1.2 * Math.sin(Math.PI * (0.18 + t * 0.68));
      const col = t > 0.55 ? 0x7a996e : 0x5c7d52;
      g.ellipsoid(lx, ly, lz, rad, 0.55, rad, col, 'foliage');
    }
  }

  // Vibrant emerald curly parsley sprigs framing the roast & apples
  const parsleySprigs = [
    [[22, 5.8, 15.5], [20, 6.5, 14.0], [23, 6.5, 12.2]],
    [[48, 5.8, 14.5], [50, 6.6, 12.5], [47, 6.5, 11.8]],
    [[58, 5.8, 29.5], [61, 6.6, 30.8], [62, 6.5, 27.5]],
    [[48, 5.8, 40.5], [47, 6.6, 43.2], [50, 6.5, 42.0]],
    [[22, 5.8, 40.0], [20, 6.6, 41.2], [23, 6.5, 43.0]],
    [[16, 5.8, 34.5], [14, 6.5, 33.2], [15, 6.5, 36.2]],
  ];
  for (let sIdx = 0; sIdx < parsleySprigs.length; sIdx += 1) {
    const pts = parsleySprigs[sIdx];
    strand(g, pts, 0x2d6e2e, 0, 'foliage');
    if (!isLod1) {
      for (let i = 0; i < pts.length; i += 1) {
        const [sx, sy, sz] = pts[i];
        const colA = (i + sIdx) % 2 === 0 ? 0x3b8738 : 0x265e27;
        const colB = (i + sIdx) % 3 === 0 ? 0x53a34a : 0x317530;
        g.set(sx + 1, sy + 1, sz, colA, 'foliage');
        g.set(sx - 1, sy + 1, sz, colB, 'foliage');
        g.set(sx, sy + 1, sz + 1, colA, 'foliage');
        g.set(sx, sy + 1, sz - 1, colB, 'foliage');
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  g.materialKeys = ['metal'];
  g._matIndexByKey = new Map([['metal', 1]]);

  const silverBright = paint('metal', 0xd8dfe6);
  const silverMid = paint('metal', 0xb6c0c9);
  const silverDeep = paint('metal', 0x87929e);
  const jusDark = paint('glaze', 0x33180c);
  const jusWarm = paint('glaze', 0x4d2513);

  buildSilverPlatter(g, silverBright, silverMid, silverDeep, isLod1);
  buildPanJusPool(g, jusDark, jusWarm, isLod1);
  buildRoastGoose(g, isLod1);
  buildBanquetGarnishes(g, isLod1);

  const handle = finish(id, g, ctx);
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.groundOffsetY = 0;
  handle.kineticParts = [];
  return handle;
}
