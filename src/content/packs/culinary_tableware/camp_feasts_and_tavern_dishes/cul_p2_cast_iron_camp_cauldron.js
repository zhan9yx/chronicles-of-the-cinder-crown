/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/cul_p2_cast_iron_camp_cauldron.js
 * Cast-Iron Camp Cauldron: pot-bellied hammered cast-iron cauldron on three grounded
 * stubby feet with flared lip, twin lug ears, brass pivot pins, and tilted wrought-iron
 * bail handle; filled with golden-amber hunter stew (venison chunks, potato cubes,
 * carrot slices, cabbage leaves, bay leaves) and a carved wooden stew spoon hooked on the lip.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_feast_cast_iron_camp_cauldron';

export const spec = Object.freeze({
  id: entryId,
  name: '铸铁营地炖锅',
  category: 'small_prop',
  subCategory: 'culinary_cookware',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.168 }),
  serving: Object.freeze({ portions: 6, style: 'shared_pot' }),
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
        sizeM: Object.freeze([0.288, 0.288, 0.27]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.288, 0.288, 0.27]),
      }),
    ]),
  }),
});

const VS = 0.006;

function hash01(x, y, z, seed = 23) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 1274126177) ^ (seed * 2654435761)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function buildCauldronBody(g, isLod1, cx, cz) {
  const ironBase = paint('metal', 0x353840);
  const ironSoot = paint('metal', 0x282a31);
  const ironRim = paint('metal', 0x43464f);
  const brassPin = paint('metal', 0xc99a42);
  const brightBrass = 0xe8c26b;

  const ironBodyColor = (x, y, z) => {
    if (y <= 8) return ironSoot(x, y, z);
    if (y >= 30) return ironRim(x, y, z);
    const h = hash01(x, y, z, 11);
    if (h > 0.92 && y < 16) return 0x4a3d35;
    return ironBase(x, y, z);
  };

  // Three grounded stubby cast-iron cauldron feet at gy = 0..7 (strictly flat at gy = 0)
  const footAngles = [Math.PI * 0.5, Math.PI * 1.1667, Math.PI * 1.8333];
  for (const ang of footAngles) {
    for (let y = 0; y <= 7; y += 1) {
      const t = y / 7;
      const radial = 13.0 - t * 2.2;
      const fx = cx + Math.cos(ang) * radial;
      const fz = cz + Math.sin(ang) * radial;
      const rad = y === 0 ? 2.5 : y <= 2 ? 2.7 : 3.0 + t * 0.5;
      g.ellipsoid(fx, y, fz, rad, 0.55, rad, ironSoot, 'iron');
    }
  }

  // Pot-bellied cast-iron vessel profile (y = 4..32)
  lathe(
    g,
    cx,
    cz,
    [
      [4, 8.5],
      [5, 12.6],
      [7, 16.6],
      [10, 19.6],
      [14, 21.5],
      [18, 21.8],
      [22, 20.5],
      [26, 18.4],
      [28, 17.7],
      [30, 19.2],
      [31, 20.4],
      [32, 19.9],
    ],
    ironBodyColor,
    'iron'
  );

  // Mid-belly foundry mold ring (y = 18)
  lathe(g, cx, cz, [[18, 22.3], [19, 22.1]], ironRim, 'iron');

  // Carve open hollow interior (y = 24..33)
  for (let y = 24; y <= 33; y += 1) {
    const innerR = y <= 28 ? 15.8 : y === 29 ? 16.3 : y === 30 ? 17.0 : 17.8;
    for (let z = cz - 19; z <= cz + 19; z += 1) {
      for (let x = cx - 19; x <= cx + 19; x += 1) {
        if (Math.hypot(x - cx, z - cz) <= innerR) {
          g.clear(x, y, z);
        }
      }
    }
  }

  // Twin cast-iron lug ears on -X and +X sides with brass pivot pins
  for (const side of [-1, 1]) {
    const lx = cx + side * 20;
    const outerX = cx + side * 22;
    g.box(
      Math.min(lx, outerX),
      29,
      cz - 2,
      Math.max(lx, outerX),
      33,
      cz + 2,
      ironRim,
      'iron'
    );
    g.ellipsoid(cx + side * 21.5, 33, cz, 1.8, 1.5, 2.2, ironRim, 'iron');

    // Brass pivot pin passing through lug ear
    g.box(
      cx + side * 21,
      32,
      cz - 3,
      cx + side * 22,
      32,
      cz + 3,
      brassPin,
      'brass'
    );
    g.set(cx + side * 22, 32, cz - 3, brightBrass, 'brass');
    g.set(cx + side * 22, 32, cz + 3, brightBrass, 'brass');
    if (!isLod1) {
      g.set(cx + side * 21, 33, cz - 2, brightBrass, 'brass');
      g.set(cx + side * 21, 33, cz + 2, brightBrass, 'brass');
    }
  }

  // Arched wrought-iron bail handle resting tilted slightly back (-Z)
  const bailPoints = [];
  const segs = 24;
  for (let i = 0; i <= segs; i += 1) {
    const a = Math.PI - (i / segs) * Math.PI;
    const bx = cx + Math.cos(a) * 22.0;
    const lift = Math.sin(a);
    const by = 32 + lift * 13.5;
    const bz = cz - lift * 5.5;
    bailPoints.push([bx, by, bz]);
  }
  strand(g, bailPoints, ironBase, 1.0, 'iron');

  // Forged center grip wrap at top of bail arch
  strand(
    g,
    [
      [cx - 4, 45.2, cz - 5.4],
      [cx, 45.6, cz - 5.6],
      [cx + 4, 45.2, cz - 5.4],
    ],
    (x, y, z) => ((x + y) % 2 === 0 ? 0x4b4e57 : 0x2d3038),
    1.35,
    'forged_metal'
  );

  // Brass end collars where bail meets pivot pins
  for (const side of [-1, 1]) {
    g.ellipsoid(cx + side * 22, 32, cz, 1.3, 1.3, 1.3, brassPin, 'brass');
  }

  // Subtle hammered rim rivets / foundry dimple highlights (LOD0 only)
  if (!isLod1) {
    for (let i = 0; i < 24; i += 1) {
      const a = (i / 24) * Math.PI * 2;
      const rx = Math.round(cx + Math.cos(a) * 20.4);
      const rz = Math.round(cz + Math.sin(a) * 20.4);
      g.set(rx, 31, rz, i % 2 === 0 ? 0x52555f : 0x2c2e35, 'iron');
    }
  }
}

function buildHunterStew(g, isLod1, cx, cz) {
  // Golden-amber hunter stew broth filling y = 24..28 (foodSurfaceY = 28 * 0.006 = 0.168m)
  for (let y = 24; y <= 28; y += 1) {
    for (let z = cz - 16; z <= cz + 16; z += 1) {
      for (let x = cx - 16; x <= cx + 16; x += 1) {
        const r = Math.hypot(x - cx, z - cz);
        if (r > 15.7) continue;
        const swirl = Math.sin(r * 0.55 + Math.atan2(z - cz, x - cx) * 2.0);
        const h = hash01(x, y, z, 41);
        let col = 0xbd7320;
        if (y === 28) {
          if (swirl > 0.62 && h > 0.45) col = 0xe3a844;
          else if (r > 13.5) col = 0x995216;
          else if (h > 0.65) col = 0xd1882c;
          else if (h < 0.25) col = 0xa85e18;
        } else {
          col = 0x9e5917;
        }
        g.set(x, y, z, col, 'glaze');
      }
    }
  }

  // Braised venison chunks
  const venison = [
    [cx - 6, 28.4, cz - 4, 2.7, 1.8, 2.3],
    [cx + 3, 28.5, cz - 7, 2.5, 1.7, 2.2],
    [cx - 9, 28.3, cz + 4, 2.4, 1.6, 2.4],
    [cx + 1, 28.4, cz + 2, 2.8, 1.9, 2.3],
    [cx + 9, 28.3, cz - 2, 2.3, 1.6, 2.1],
    [cx - 2, 28.3, cz + 9, 2.5, 1.6, 2.2],
  ];
  for (const [vx, vy, vz, rx, ry, rz] of venison) {
    g.ellipsoid(
      vx,
      vy,
      vz,
      rx,
      ry,
      rz,
      (x, y, z) => {
        const h = hash01(x, y, z, 53);
        if (y >= 30) return 0x451b10;
        return h > 0.6 ? 0x6f311d : h > 0.25 ? 0x5c2616 : 0x823e26;
      },
      'fur'
    );
  }

  // Golden waxy potato cubes
  const potatoes = [
    [cx - 2, 28.3, cz - 9, 2.1, 1.6, 2.0],
    [cx + 8, 28.4, cz - 6, 2.0, 1.5, 2.1],
    [cx - 11, 28.3, cz - 1, 2.2, 1.5, 1.9],
    [cx - 4, 28.4, cz + 4, 2.1, 1.6, 2.1],
    [cx + 6, 28.3, cz + 7, 2.0, 1.5, 2.0],
    [cx + 11, 28.2, cz + 3, 1.9, 1.4, 1.9],
  ];
  for (const [px, py, pz, rx, ry, rz] of potatoes) {
    g.ellipsoid(
      px,
      py,
      pz,
      rx,
      ry,
      rz,
      (x, y, z) => {
        const h = hash01(x, y, z, 67);
        return y >= 29 && h > 0.55 ? 0xf2dfa4 : h > 0.3 ? 0xe5cb86 : 0xcfa95d;
      },
      'plaster'
    );
  }

  // Bright orange carrot coin slices
  const carrots = [
    [cx - 8, 28.6, cz - 8],
    [cx + 5, 28.7, cz - 1],
    [cx - 1, 28.6, cz - 3],
    [cx - 7, 28.6, cz + 9],
    [cx + 2, 28.6, cz + 11],
    [cx + 10, 28.6, cz - 8],
  ];
  for (const [kx, ky, kz] of carrots) {
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > 2.1) continue;
        const col = d < 0.9 ? 0xf59a42 : d < 1.6 ? 0xe66a1e : 0xcc5212;
        g.set(kx + dx, Math.round(ky), kz + dz, col, 'plaster');
        if (d < 1.5) g.set(kx + dx, Math.round(ky) + 1, kz + dz, col, 'plaster');
      }
    }
  }

  // Curled green cabbage leaf wedges
  const cabbages = [
    [cx - 12, 28, cz + 5, 1, 0.3],
    [cx + 3, 28, cz - 12, -0.4, 1],
    [cx - 5, 28, cz + 12, 0.8, -0.5],
    [cx + 12, 28, cz + 1, -0.8, 0.5],
  ];
  for (const [bx, by, bz, dirX, dirZ] of cabbages) {
    for (let u = -2; u <= 3; u += 1) {
      for (let v = -2; v <= 2; v += 1) {
        if (Math.abs(u) + Math.abs(v) > 4) continue;
        const x = Math.round(bx + u * dirX - v * dirZ);
        const z = Math.round(bz + u * dirZ + v * dirX);
        if (Math.hypot(x - cx, z - cz) > 15.2) continue;
        const lift = Math.abs(v) === 2 ? 1 : 0;
        const isVein = v === 0;
        const col = isVein ? 0xb4cc7e : (u + v) % 2 === 0 ? 0x5c8c38 : 0x74a64a;
        g.set(x, by + lift, z, col, 'foliage');
        g.set(x, by + lift + 1, z, isVein ? 0xc2d692 : 0x4b752c, 'foliage');
      }
    }
  }

  // Two floating bay leaves
  const bayLeaves = [
    [[cx - 3, 29, cz + 1], [cx + 1, 29, cz - 1]],
    [[cx + 6, 29, cz + 3], [cx + 9, 29, cz + 6]],
  ];
  for (const [p0, p1] of bayLeaves) {
    strand(g, [p0, p1], 0x8ea362, 0, 'foliage');
    const mx = Math.round((p0[0] + p1[0]) / 2);
    const mz = Math.round((p0[2] + p1[2]) / 2);
    g.ellipsoid(mx, 29, mz, 2.2, 0.5, 1.1, (x, y, z) => ((x + z) % 2 === 0 ? 0x4c6b2f : 0x5f803c), 'foliage');
  }

  // Tiny cracked pepper & chopped herb flecks floating on broth surface (LOD0 only)
  if (!isLod1) {
    const fleckPalette = [0x2b221e, 0x3b7826, 0x579936, 0x362820, 0xf2c864];
    for (let z = cz - 14; z <= cz + 14; z += 1) {
      for (let x = cx - 14; x <= cx + 14; x += 1) {
        if (Math.hypot(x - cx, z - cz) > 14.5) continue;
        const h = hash01(x, 29, z, 109);
        if (h > 0.87 && !g.isSolid(x, 29, z)) {
          const col = fleckPalette[Math.floor(hash01(x, 29, z, 137) * fleckPalette.length)];
          g.set(x, 29, z, col, 'foliage');
        }
      }
    }
  }
}

function buildWoodenSpoon(g, isLod1, cx, cz) {
  const wood = paint('timber', 0x915b33);
  const darkWood = paint('timber', 0x6b3e1f);

  // Carved oval spoon bowl dipping into the front-right of the stew
  const bx = cx + 7;
  const bz = cz + 6;
  g.ellipsoid(bx, 27.6, bz, 3.2, 1.3, 2.5, wood, 'timber');
  // Slight broth scoop inside the spoon bowl
  g.ellipsoid(bx, 28.4, bz, 2.0, 0.6, 1.5, 0xd48b2e, 'glaze');

  // Curved carved handle rising across the flared rim (cx + 15, 32, cz + 12) and out to tip
  strand(
    g,
    [
      [bx + 2, 28.5, bz + 1.5],
      [cx + 12, 30.8, cz + 9.5],
      [cx + 15.5, 33.0, cz + 12.2],
      [cx + 19.5, 37.5, cz + 15.2],
      [cx + 22.5, 41.2, cz + 17.5],
    ],
    wood,
    1.1,
    'timber'
  );

  // Underside notched hook catching the cauldron's flared lip
  g.box(cx + 15, 31, cz + 12, cx + 16, 32, cz + 13, darkWood, 'timber');

  // Tapered carved spoon handle tip with hanging notch detail (LOD0)
  g.ellipsoid(cx + 23, 41.8, cz + 18, 1.4, 1.1, 1.2, darkWood, 'timber');
  if (!isLod1) {
    g.set(cx + 23, 42, cz + 18, 0xb87e4d, 'timber');
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(60, 48, 60, VS);
  g.materialKeys = ['iron'];
  g._matIndexByKey = new Map([['iron', 1]]);
  const cx = 30;
  const cz = 30;

  buildCauldronBody(g, isLod1, cx, cz);
  buildHunterStew(g, isLod1, cx, cz);
  buildWoodenSpoon(g, isLod1, cx, cz);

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
