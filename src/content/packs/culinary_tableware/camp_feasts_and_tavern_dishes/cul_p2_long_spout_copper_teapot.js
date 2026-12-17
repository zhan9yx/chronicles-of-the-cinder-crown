/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/cul_p2_long_spout_copper_teapot.js
 * Long-Spout Copper Teapot: bulbous hammered rose-copper tavern teapot grounded on a
 * flat hammered-copper foot ring at gy = 0, with chased brass waist band, tin-lined rim,
 * slender S-shaped gooseneck pouring spout with brass collar, arched ebony-wrapped copper
 * D-handle, and domed hinged copper lid topped with a carved jade-green finial knob.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_feast_long_spout_copper_teapot';

export const spec = Object.freeze({
  id: entryId,
  name: '长嘴红铜茶壶',
  category: 'small_prop',
  subCategory: 'culinary_beverage',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.18 }),
  serving: Object.freeze({ portions: 4, style: 'beverage_pot' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['teapot', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.24, 0.20]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.24, 0.20]),
      }),
    ]),
  }),
});

const VS = 0.006;

function hash01(x, y, z, seed = 47) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 1274126177) ^ (seed * 2654435761)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function buildTeapotBody(g, isLod1, cx, cz) {
  const roseCopper = paint('metal', 0xc46743);
  const darkCopper = paint('metal', 0x9c482b);
  const brightCopper = paint('metal', 0xd9805b);
  const brass = paint('metal', 0xd1a044);
  const brightBrass = 0xebc872;
  const tin = paint('metal', 0xcbd1d8);

  const copperColor = (x, y, z) => {
    if (y <= 5) return darkCopper(x, y, z);
    if (!isLod1) {
      const h = hash01(x, y, z, 19);
      if (h > 0.87) return 0xe08d67;
      if (h < 0.14) return 0x8f4126;
    }
    return y >= 21 ? brightCopper(x, y, z) : roseCopper(x, y, z);
  };

  // Strictly flat grounded hammered-copper foot ring at gy = 0..2 (bufMinY = 0)
  lathe(g, cx, cz, [[0, 9.8], [1, 10.2], [2, 9.6]], darkCopper, 'hammered_copper');
  // Hollow center underside of foot ring at y = 0
  for (let z = cz - 8; z <= cz + 8; z += 1) {
    for (let x = cx - 8; x <= cx + 8; x += 1) {
      if (Math.hypot(x - cx, z - cz) <= 6.8) {
        g.clear(x, 0, z);
      }
    }
  }

  // Bulbous hammered rose-copper belly and collared neck (y = 2..28)
  lathe(
    g,
    cx,
    cz,
    [
      [2, 9.6],
      [4, 11.8],
      [7, 13.6],
      [11, 14.8],
      [14, 15.0],
      [17, 14.4],
      [21, 12.6],
      [24, 10.4],
      [26, 8.9],
      [27, 8.5],
      [28, 9.1],
    ],
    copperColor,
    'hammered_copper'
  );

  // Chased brass waist band wrapping mid-belly (y = 13..16)
  lathe(
    g,
    cx,
    cz,
    [
      [13, 15.2],
      [14, 15.4],
      [15, 15.3],
      [16, 15.0],
    ],
    (x, y, z) => (y === 13 || y === 16 ? brightBrass : brass(x, y, z)),
    'hammered_copper'
  );

  // Fine chased waist band rivets / beading (LOD0 only)
  if (!isLod1) {
    for (let i = 0; i < 24; i += 1) {
      const a = (i / 24) * Math.PI * 2;
      const rx = Math.round(cx + Math.cos(a) * 15.6);
      const rz = Math.round(cz + Math.sin(a) * 15.6);
      g.set(rx, 14, rz, i % 2 === 0 ? brightBrass : 0xa87828, 'hammered_copper');
    }
  }

  // Tin-lined rim lip around lid opening (y = 27..28)
  for (let y = 27; y <= 28; y += 1) {
    for (let z = cz - 10; z <= cz + 10; z += 1) {
      for (let x = cx - 10; x <= cx + 10; x += 1) {
        const r = Math.hypot(x - cx, z - cz);
        if (r >= 7.8 && r <= 9.3) {
          g.set(x, y, z, tin(x, y, z), 'hammered_copper');
        }
      }
    }
  }
}

function buildLidAndFinial(g, isLod1, cx, cz) {
  const roseCopper = paint('metal', 0xc46743);
  const brightCopper = paint('metal', 0xd9805b);
  const brass = paint('metal', 0xd1a044);
  const brightBrass = 0xebc872;
  const jade = paint('glaze', 0x3e8c60);

  // Domed hinged copper lid (y = 28..34)
  lathe(
    g,
    cx,
    cz,
    [
      [28, 8.0],
      [29, 7.8],
      [30, 7.3],
      [31, 6.5],
      [32, 5.5],
      [33, 4.3],
      [34, 3.0],
    ],
    (x, y, z) => (y >= 32 ? brightCopper(x, y, z) : roseCopper(x, y, z)),
    'hammered_copper'
  );

  // Brass lotus seat collar under finial
  lathe(g, cx, cz, [[34, 2.8], [35, 2.2]], brass, 'hammered_copper');

  // Carved jade-green finial knob (y = 35..40)
  lathe(
    g,
    cx,
    cz,
    [
      [35, 1.5],
      [36, 2.5],
      [37, 2.9],
      [38, 2.5],
      [39, 1.7],
      [40, 0.9],
    ],
    (x, y, z) => {
      if (y === 40) return 0x7fd4a1;
      if (y === 36) return 0x2b6b46;
      return jade(x, y, z);
    },
    'hammered_copper'
  );

  // Brass hinge knuckle and rivet connecting back of lid (-X) to rim
  g.box(cx - 10, 27, cz - 2, cx - 8, 30, cz + 2, brass, 'hammered_copper');
  g.box(cx - 10, 29, cz - 3, cx - 9, 29, cz + 3, brightBrass, 'hammered_copper');
  if (!isLod1) {
    g.set(cx - 10, 28, cz - 2, brightBrass, 'hammered_copper');
    g.set(cx - 10, 28, cz + 2, brightBrass, 'hammered_copper');
    g.set(cx - 9, 30, cz, brightBrass, 'hammered_copper');
  }
}

function buildGooseneckSpout(g, isLod1, cx, cz) {
  const roseCopper = paint('metal', 0xc46743);
  const brightCopper = paint('metal', 0xd9805b);
  const brass = paint('metal', 0xd1a044);
  const brightBrass = 0xebc872;

  // Chased brass spout collar mounting at lower-front belly (+X)
  g.ellipsoid(cx + 13.5, 10.5, cz, 2.6, 3.3, 3.3, brass, 'hammered_copper');
  if (!isLod1) {
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      g.set(
        cx + 14,
        Math.round(10.5 + Math.cos(a) * 3.1),
        Math.round(cz + Math.sin(a) * 3.1),
        brightBrass,
        'hammered_copper'
      );
    }
  }

  // Slender S-shaped gooseneck long pouring spout extending forward (+X) to y = 31 (~0.186m)
  g.sculptTaperedSpine(
    [
      { x: cx + 13.5, y: 10.5, z: cz, rx: 2.5, ry: 2.5, rz: 2.5 },
      { x: cx + 18.0, y: 11.2, z: cz, rx: 2.0, ry: 2.0, rz: 2.0 },
      { x: cx + 22.5, y: 14.5, z: cz, rx: 1.65, ry: 1.65, rz: 1.65 },
      { x: cx + 25.5, y: 20.5, z: cz, rx: 1.4, ry: 1.4, rz: 1.4 },
      { x: cx + 28.0, y: 26.8, z: cz, rx: 1.2, ry: 1.2, rz: 1.2 },
      { x: cx + 30.8, y: 30.2, z: cz, rx: 1.05, ry: 1.05, rz: 1.05 },
      { x: cx + 32.5, y: 31.2, z: cz, rx: 0.9, ry: 0.9, rz: 0.9 },
    ],
    {
      stepsPerSeg: 14,
      matKey: 'hammered_copper',
      colorFn: (x, y, z, t) => {
        if (t > 0.93) return 0xd4dae0;
        if (t > 0.44 && t < 0.52) return brightBrass;
        return t > 0.6 ? brightCopper(x, y, z) : roseCopper(x, y, z);
      },
    }
  );

  // Decorative brass ring cuff mid-spout
  g.ellipsoid(cx + 25.4, 20.2, cz, 1.7, 1.4, 1.7, brass, 'hammered_copper');
}

function buildEbonyHandle(g, isLod1, cx, cz) {
  const roseCopper = paint('metal', 0xc46743);
  const brass = paint('metal', 0xd1a044);
  const brightBrass = 0xebc872;
  const ebony = paint('timber', 0x332823);

  // Upper and lower forged copper/brass scroll lugs on back of belly (-X)
  g.box(cx - 13, 24, cz - 1, cx - 9, 26, cz + 1, brass, 'hammered_copper');
  g.box(cx - 16, 9, cz - 1, cx - 12, 11, cz + 1, brass, 'hammered_copper');

  // Copper upper & lower D-handle arms
  strand(
    g,
    [
      [cx - 10, 25.5, cz],
      [cx - 16, 26.5, cz],
      [cx - 20, 24.5, cz],
      [cx - 21, 22.5, cz],
    ],
    roseCopper,
    1.05,
    'hammered_copper'
  );
  strand(
    g,
    [
      [cx - 13, 10.0, cz],
      [cx - 18, 9.5, cz],
      [cx - 20.5, 11.5, cz],
      [cx - 21, 13.5, cz],
    ],
    roseCopper,
    1.05,
    'hammered_copper'
  );

  // Arched ebony-wrapped vertical grip (y = 13..23)
  strand(
    g,
    [
      [cx - 21, 13.5, cz],
      [cx - 22, 16.5, cz],
      [cx - 22, 19.5, cz],
      [cx - 21, 22.5, cz],
    ],
    ebony,
    1.55,
    1
  );

  // Brass ferrule collars securing ebony grip to copper arms
  g.ellipsoid(cx - 21, 13.2, cz, 1.5, 0.9, 1.5, brightBrass, 'hammered_copper');
  g.ellipsoid(cx - 21, 22.8, cz, 1.5, 0.9, 1.5, brightBrass, 'hammered_copper');

  if (!isLod1) {
    // Brass thumb rest nub and grip pin rivets
    g.ellipsoid(cx - 17, 27.3, cz, 1.1, 0.9, 1.1, brightBrass, 'hammered_copper');
    g.set(cx - 22, 16, cz - 1, brightBrass, 'hammered_copper');
    g.set(cx - 22, 16, cz + 1, brightBrass, 'hammered_copper');
    g.set(cx - 22, 20, cz - 1, brightBrass, 'hammered_copper');
    g.set(cx - 22, 20, cz + 1, brightBrass, 'hammered_copper');
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(60, 42, 34, VS);
  const cx = 26;
  const cz = 17;

  buildTeapotBody(g, isLod1, cx, cz);
  buildLidAndFinial(g, isLod1, cx, cz);
  buildGooseneckSpout(g, isLod1, cx, cz);
  buildEbonyHandle(g, isLod1, cx, cz);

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
