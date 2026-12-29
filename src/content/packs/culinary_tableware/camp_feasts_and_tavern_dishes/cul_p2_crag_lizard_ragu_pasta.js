/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/cul_p2_crag_lizard_ragu_pasta.js
 * Crag-Lizard Ragu Pasta: wide-rimmed rustic Tuscan-cream ceramic pasta bowl with
 * terracotta ring stripe on a flat grounded foot; coiled nest of golden pappardelle
 * ribbons topped with slow-simmered ruby-brown crag-lizard tomato ragu, seared meat
 * chunks, shaved aged white cheese curls, dark olives, fresh basil leaves, and a
 * silver fork resting on the rim.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_feast_crag_lizard_ragu_pasta';

export const spec = Object.freeze({
  id: entryId,
  name: '岩蜥肉酱意面',
  category: 'small_prop',
  subCategory: 'culinary_feast',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.066 }),
  serving: Object.freeze({ portions: 2, style: 'single_plate' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['plate', 'bowl', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.11, 0.32]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.32, 0.11, 0.32]),
      }),
    ]),
  }),
});

const VS = 0.006;

function hash01(x, y, z, seed = 29) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 1274126177) ^ (seed * 2654435761)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function buildCeramicBowl(g, cx, cz) {
  const bisqueFoot = paint('plaster', 0xbfa384);
  const tuscanCream = paint('glaze', 0xede2cc);
  const terracotta = paint('glaze', 0xb55031);

  // Strictly flat grounded ceramic foot ring at gy = 0..1 (bufMinY = 0)
  lathe(g, cx, cz, [[0, 12.6], [1, 13.0]], bisqueFoot, 'plaster');

  // Wide-rimmed Tuscan-cream glazed ceramic pasta bowl (y = 2..10)
  lathe(
    g,
    cx,
    cz,
    [
      [2, 14.5],
      [4, 17.6],
      [6, 19.8],
      [8, 22.8],
      [9, 25.0],
      [10, 24.7],
    ],
    tuscanCream,
    'glaze'
  );

  // Carve hollow central pasta well and paint terracotta rim stripes
  for (let y = 4; y <= 11; y += 1) {
    const innerR = y <= 5 ? 14.2 : y === 6 ? 15.2 : y === 7 ? 16.4 : y === 8 ? 17.6 : 18.4;
    for (let z = cz - 26; z <= cz + 26; z += 1) {
      for (let x = cx - 26; x <= cx + 26; x += 1) {
        const r = Math.hypot(x - cx, z - cz);
        if (r <= innerR) {
          g.clear(x, y, z);
        } else if (y === 9 || y === 10) {
          if (r >= 21.1 && r <= 22.8) {
            g.set(x, y, z, terracotta(x, y, z), 'glaze');
          } else if (y === 10 && r >= 24.0 && r <= 25.0) {
            g.set(x, y, z, 0x9c4024, 'glaze');
          } else if (y === 9 && r >= 19.3 && r <= 20.0) {
            g.set(x, y, z, 0xc97b38, 'glaze');
          }
        }
      }
    }
  }
}

function buildPappardelleNest(g, cx, cz) {
  // Base pasta bed filling bottom of well (y = 4..6)
  for (let y = 4; y <= 6; y += 1) {
    const rad = y === 4 ? 14.0 : y === 5 ? 14.8 : 15.5;
    for (let z = cz - 16; z <= cz + 16; z += 1) {
      for (let x = cx - 16; x <= cx + 16; x += 1) {
        if (Math.hypot(x - cx, z - cz) <= rad) {
          const h = hash01(x, y, z, 13);
          g.set(x, y, z, h > 0.5 ? 0xe5b84c : 0xd6a238, 'plaster');
        }
      }
    }
  }

  // Coiled golden ribbon pappardelle pasta strands (y = 7..10)
  const ribbonColor = (x, y, z) => {
    const wave = Math.sin(x * 0.65 - z * 0.55 + y * 1.1);
    const h = hash01(x, y, z, 37);
    if (wave > 0.45) return h > 0.5 ? 0xf6d87e : 0xf0c960;
    if (wave < -0.45) return 0xcf9730;
    return h > 0.4 ? 0xe6b94c : 0xdba83d;
  };

  for (let loop = 0; loop < 4; loop += 1) {
    const pts = [];
    const baseR = 14.2 - loop * 2.7;
    const phase = loop * 1.45;
    const steps = 36;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const a = phase + t * Math.PI * 2.2;
      const r = Math.max(2.0, baseR - t * 1.6 + Math.sin(a * 3 + loop) * 0.9);
      const px = cx + Math.cos(a) * r;
      const pz = cz + Math.sin(a) * r;
      const py = 7.3 + loop * 0.65 + Math.sin(a * 4 + loop * 2) * 0.7;
      pts.push([px, py, pz]);
    }
    strand(g, pts, ribbonColor, 1.15, 'plaster');
  }
}

function buildCragLizardRagu(g, isLod1, cx, cz) {
  // Rich ruby-brown slow-simmered tomato ragu sauce mound in center (peak y = 11 -> 0.066m)
  for (let y = 7; y <= 11; y += 1) {
    const maxR = y === 7 ? 11.8 : y === 8 ? 11.2 : y === 9 ? 9.8 : y === 10 ? 7.8 : 5.2;
    for (let z = cz - 13; z <= cz + 13; z += 1) {
      for (let x = cx - 13; x <= cx + 13; x += 1) {
        const ang = Math.atan2(z - cz, x - cx);
        const edgeWobble = Math.sin(ang * 5) * 1.1 + Math.cos(ang * 3 + 1) * 0.7;
        const r = Math.hypot(x - cx, z - cz);
        if (r > maxR + edgeWobble) continue;
        const h = hash01(x, y, z, 59);
        let col = 0x8f2518;
        if (h > 0.76) col = 0xb33822;
        else if (h > 0.45) col = 0x9c2b1b;
        else if (h < 0.22) col = 0x6b1910;
        g.set(x, y, z, col, 'glaze');
      }
    }
  }

  // Seared crag-lizard meat chunks nestled into the ragu
  const meatChunks = [
    [cx - 4, 10.2, cz - 3, 2.3, 1.5, 2.0],
    [cx + 3, 10.5, cz - 4, 2.2, 1.5, 2.1],
    [cx - 6, 9.5, cz + 4, 2.1, 1.4, 1.9],
    [cx + 1, 11.1, cz + 1, 2.5, 1.6, 2.2],
    [cx + 6, 9.6, cz + 3, 2.0, 1.4, 2.0],
    [cx - 1, 9.8, cz + 6, 2.2, 1.4, 1.8],
    [cx - 7, 9.2, cz - 2, 1.9, 1.3, 1.8],
    [cx + 5, 9.4, cz - 6, 1.8, 1.3, 1.9],
  ];
  for (const [mx, my, mz, rx, ry, rz] of meatChunks) {
    g.ellipsoid(
      mx,
      my,
      mz,
      rx,
      ry,
      rz,
      (x, y, z) => {
        const h = hash01(x, y, z, 73);
        if (y >= 12) return 0x451a11;
        return h > 0.55 ? 0x692b1c : h > 0.25 ? 0x542115 : 0x7d3724;
      }, 'plaster');
  }

  // Dark olives nestled around the ragu
  const olives = [
    [cx - 8, 9.6, cz + 1],
    [cx + 7, 9.7, cz - 2],
    [cx - 2, 10.6, cz - 7],
    [cx + 3, 10.2, cz + 7],
    [cx - 5, 10.1, cz + 7],
  ];
  for (const [ox, oy, oz] of olives) {
    g.ellipsoid(ox, oy, oz, 1.4, 1.1, 1.2, (x, y, z) => (y > oy + 0.4 ? 0x4a3b4f : 0x2c222e), 'plaster');
  }

  // Shaved aged white cheese curls (simplified in LOD1)
  const cheeseCurls = isLod1
    ? [
        [[cx - 4, 11.4, cz - 1], [cx - 2, 12.2, cz + 1], [cx, 11.8, cz + 2]],
        [[cx + 2, 11.5, cz - 3], [cx + 4, 12.1, cz - 1], [cx + 5, 11.4, cz + 1]],
        [[cx - 3, 10.8, cz + 4], [cx, 11.3, cz + 5], [cx + 2, 10.8, cz + 4]],
        [[cx - 6, 10.3, cz - 4], [cx - 4, 10.8, cz - 5]],
      ]
    : [
        [[cx - 4, 11.5, cz - 1], [cx - 2, 12.4, cz + 1], [cx, 12.0, cz + 2]],
        [[cx + 2, 11.6, cz - 3], [cx + 4, 12.3, cz - 1], [cx + 5, 11.5, cz + 1]],
        [[cx - 3, 10.9, cz + 4], [cx, 11.5, cz + 5], [cx + 2, 10.9, cz + 4]],
        [[cx - 6, 10.4, cz - 4], [cx - 4, 11.0, cz - 5], [cx - 2, 10.7, cz - 4]],
        [[cx + 5, 10.4, cz + 4], [cx + 7, 10.8, cz + 2]],
        [[cx - 7, 10.2, cz + 2], [cx - 5, 10.7, cz + 4]],
        [[cx + 1, 12.2, cz - 2], [cx + 3, 12.5, cz]],
        [[cx - 2, 11.8, cz - 4], [cx, 12.2, cz - 3]],
      ];

  for (const curl of cheeseCurls) {
    strand(
      g,
      curl,
      (x, y, z) => ((x + y + z) % 3 === 0 ? 0xfaf5e6 : (x + z) % 2 === 0 ? 0xf2e7cb : 0xe5d5b0),
      0.7, 'plaster');
  }

  // Fresh bright-green basil leaves crowning the ragu
  const basilLeaves = [
    { x: cx - 1, y: 12, z: cz - 1, dx: 1, dz: -0.6 },
    { x: cx + 2, y: 12, z: cz + 2, dx: -0.5, dz: 1 },
    { x: cx - 4, y: 11, z: cz + 2, dx: -0.9, dz: 0.4 },
  ];
  for (const leaf of basilLeaves) {
    for (let u = -2; u <= 3; u += 1) {
      for (let v = -1; v <= 1; v += 1) {
        if (Math.abs(u) === 3 && Math.abs(v) === 1) continue;
        const lx = Math.round(leaf.x + u * leaf.dx - v * leaf.dz);
        const lz = Math.round(leaf.z + u * leaf.dz + v * leaf.dx);
        const ly = leaf.y + (Math.abs(v) === 1 && u >= 0 ? 1 : 0);
        const col = v === 0 ? 0x7ac256 : (u + v) % 2 === 0 ? 0x3d8c29 : 0x52a838;
        g.set(lx, ly, lz, col, 'foliage');
      }
    }
  }

  // Fine grated cheese dust & chopped basil/pepper flecks (LOD0 only)
  if (!isLod1) {
    for (let z = cz - 14; z <= cz + 14; z += 1) {
      for (let x = cx - 14; x <= cx + 14; x += 1) {
        const r = Math.hypot(x - cx, z - cz);
        if (r > 13.8) continue;
        const h = hash01(x, 12, z, 113);
        if (h > 0.87) {
          for (let y = 12; y >= 8; y -= 1) {
            if (g.isSolid(x, y, z)) {
              const col = h > 0.945 ? 0xf7f0dc : h > 0.91 ? 0x3b8526 : 0x2c221d;
              g.set(x, Math.min(13, y + 1), z, col, h > 0.91 && h <= 0.945 ? 'foliage' : 'plaster');
              break;
            }
          }
        }
      }
    }
  }
}

function buildSilverFork(g, isLod1) {
  const silver = paint('metal', 0xcfd6de);
  const brightSilver = 0xebeff5;

  // Tapered silver handle resting tangentially on the right rim (x = 42..49, z = 14..42, y = 10..11)
  strand(
    g,
    [
      [48, 10.2, 41],
      [47, 10.6, 36],
      [46, 10.9, 31],
      [45, 11.0, 26],
      [44, 10.9, 22],
    ],
    silver,
    0.85,
    'metal'
  );

  // Widened fork handle pommel
  g.ellipsoid(48.3, 10.2, 41.5, 1.3, 0.7, 1.6, brightSilver, 'metal');

  // Fork shoulder base
  g.box(42, 10, 20, 46, 11, 22, silver, 'metal');

  // Four slender silver tines curving slightly up at tips
  const tineXs = isLod1 ? [42, 44, 46] : [42, 43, 45, 46];
  for (const tx of tineXs) {
    strand(
      g,
      [
        [tx, 10.6, 20],
        [tx, 10.8, 17],
        [tx, 11.3, 14],
      ],
      brightSilver,
      0,
      'metal'
    );
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(54, 20, 54, VS);
  g.materialKeys = ['glaze'];
  g._matIndexByKey = new Map([['glaze', 1]]);
  const cx = 27;
  const cz = 27;

  buildCeramicBowl(g, cx, cz);
  buildPappardelleNest(g, cx, cz);
  buildCragLizardRagu(g, isLod1, cx, cz);
  buildSilverFork(g, isLod1);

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
