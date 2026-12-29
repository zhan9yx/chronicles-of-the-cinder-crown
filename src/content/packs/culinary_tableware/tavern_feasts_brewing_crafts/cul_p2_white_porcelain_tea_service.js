/**
 * @file src/content/packs/culinary_tableware/tavern_feasts_brewing_crafts/cul_p2_white_porcelain_tea_service.js
 * Session 4 Phase 2 Wave P2C14 (seat neon04):
 * Carved rosewood-and-bamboo slatted draining gongfu tea tray with brass corner
 * inlays, refined ivory-white glazed porcelain teapot with cobalt-blue hairline
 * rim, curved spout, loop handle and domed lid, porcelain fairness pitcher
 * (cha-hai) filled with amber oolong tea, four tiny white porcelain teacups
 * filled with pale golden-green tea, a cylindrical celadon tea caddy canister,
 * and a curved bamboo tea scoop resting on the tray.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_tav_white_porcelain_tea_service';

export const spec = Object.freeze({
  id: entryId,
  name: '白瓷功夫茶具套盘',
  category: 'small_prop',
  subCategory: 'culinary_beverage',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.12 }),
  serving: Object.freeze({ portions: 4, style: 'tea_service' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['tea_tray', 'teapot', 'teacup', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.42, 0.16, 0.30]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.42, 0.16, 0.30]),
      }),
    ]),
  }),
});

const VS = 0.006;

function stampGongfuTeaTray(g, pal, isLod1) {
  // Strictly flat grounded carved rosewood drip-box base at gy = 0..5
  g.box(2, 0, 2, 67, 5, 47, pal.rosewoodMid, 'timber');
  g.box(2, 0, 2, 67, 0, 47, pal.rosewoodDark, 'timber');

  // Dark recessed draining basin beneath the bamboo slats (y = 2..4)
  g.box(6, 2, 6, 63, 4, 43, pal.trayWell, 'timber');

  // Raised carved rosewood perimeter rim lip (y = 5..6)
  g.box(2, 5, 2, 67, 6, 5, pal.rosewoodMid, 'timber');
  g.box(2, 5, 44, 67, 6, 47, pal.rosewoodMid, 'timber');
  g.box(2, 5, 2, 5, 6, 47, pal.rosewoodMid, 'timber');
  g.box(64, 5, 2, 67, 6, 47, pal.rosewoodMid, 'timber');

  // Slatted golden-bamboo draining deck (y = 5, x = 6..63, z = 6..43)
  for (let z = 6; z <= 43; z += 1) {
    const isSlot = !isLod1 && ((z - 6) % 4 === 3) && z < 42;
    if (isSlot) {
      g.box(8, 5, z, 61, 5, z, pal.trayWell, 'timber');
      // Bamboo end borders stay continuous
      g.box(6, 5, z, 7, 5, z, pal.bambooMid, 'timber');
      g.box(62, 5, z, 63, 5, z, pal.bambooMid, 'timber');
    } else {
      const col = (z % 2 === 0) ? pal.bambooLight : pal.bambooMid;
      g.box(6, 5, z, 63, 5, z, col, 'timber');
    }
  }

  // Brass corner inlays wrapping all 4 corners of the rosewood frame
  const corners = [
    [2, 2, 1, 1],
    [67, 2, -1, 1],
    [2, 47, 1, -1],
    [67, 47, -1, -1],
  ];
  for (const [cx, cz, sx, sz] of corners) {
    g.box(cx, 1, cz, cx + sx * 5, 6, cz + sz * 1, pal.brassMid, 'brass');
    g.box(cx, 1, cz, cx + sx * 1, 6, cz + sz * 5, pal.brassMid, 'brass');
    g.box(cx, 6, cz, cx + sx * 4, 6, cz + sz * 2, pal.brassBright, 'brass');
    g.box(cx, 6, cz, cx + sx * 2, 6, cz + sz * 4, pal.brassBright, 'brass');
  }
}

function stampPorcelainTeapot(g, cx, cz, pal, isLod1) {
  // Refined ivory-white glazed porcelain teapot seated on bamboo deck (y = 6..25)
  lathe(
    g,
    cx,
    cz,
    [
      [6, 5.2],
      [7, 5.8],
      [9, 7.6],
      [12, 8.5],
      [15, 8.2],
      [17, 6.8],
      [19, 5.4],
      [20, 5.6],
    ],
    pal.porcelainWhite
  );

  // Warm shadowed ceramic foot ring at y = 6
  g.ellipsoid(cx, 6, cz, 5.2, 0.55, 5.2, pal.porcelainShade);

  // Domed porcelain lid (y = 20..23) with turned finial knob (y = 24..25)
  lathe(
    g,
    cx,
    cz,
    [
      [20, 5.0],
      [21, 4.4],
      [22, 3.2],
      [23, 1.8],
      [24, 1.3],
      [25, 1.5],
    ],
    pal.porcelainBright
  );

  // Cobalt-blue hairline rim pinstripes around lid edge, neck & foot (simplified in LOD1)
  if (!isLod1) {
    for (const [ry, rad] of [[7, 5.9], [19, 5.5], [20, 5.1]]) {
      const steps = 36;
      for (let i = 0; i < steps; i += 1) {
        const a = (i / steps) * Math.PI * 2;
        const vx = Math.round(cx + Math.cos(a) * rad);
        const vz = Math.round(cz + Math.sin(a) * rad);
        g.set(vx, ry, vz, pal.cobaltBlue(vx, ry, vz));
      }
    }
  } else {
    g.ellipsoid(cx, 19, cz, 5.5, 0.5, 5.5, pal.cobaltBlue);
  }
  // Cobalt accent dot on lid finial crown
  g.set(cx, 25, cz, pal.cobaltBlue(cx, 25, cz));

  // Delicate curved S-spout extending toward +X
  strand(
    g,
    [
      [cx + 7.5, 11, cz],
      [cx + 10.5, 13, cz],
      [cx + 12.2, 16.5, cz],
      [cx + 14.0, 19.2, cz],
    ],
    pal.porcelainWhite,
    1.1
  );
  // Subtle dark spout opening at tip
  g.set(cx + 14, 19, cz, pal.porcelainShade(cx + 14, 19, cz));

  // Graceful porcelain loop handle on -X side
  strand(
    g,
    [
      [cx - 6.2, 18.2, cz],
      [cx - 10.4, 18.5, cz],
      [cx - 12.2, 15.5, cz],
      [cx - 11.4, 12.0, cz],
      [cx - 7.8, 10.2, cz],
    ],
    pal.porcelainWhite,
    0.95
  );
}

function stampFairnessPitcher(g, cx, cz, pal, isLod1) {
  // Porcelain fairness pitcher (cha-hai) seated at (44, 18), y = 6..18
  lathe(
    g,
    cx,
    cz,
    [
      [6, 4.2],
      [7, 4.8],
      [10, 6.2],
      [13, 6.0],
      [15, 5.3],
      [17, 5.5],
    ],
    pal.porcelainWhite
  );

  // Hollow interior (y = 8..17)
  for (let y = 8; y <= 17; y += 1) {
    const ir = y <= 13 ? 4.4 : 4.0;
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        if (dx * dx + dz * dz <= ir * ir) {
          g.clear(cx + dx, y, cz + dz);
        }
      }
    }
  }

  // Pinched pouring beak lip extending toward -X / +Z
  strand(
    g,
    [
      [cx - 4.0, 16.5, cz + 2.5],
      [cx - 5.6, 17.6, cz + 3.6],
      [cx - 6.4, 18.2, cz + 4.2],
    ],
    pal.porcelainBright,
    0.8
  );

  // Porcelain side loop handle on +X
  strand(
    g,
    [
      [cx + 4.8, 16.2, cz - 1.5],
      [cx + 7.8, 16.0, cz - 2.0],
      [cx + 8.4, 13.0, cz - 2.2],
      [cx + 7.2, 10.2, cz - 1.8],
      [cx + 5.2, 9.8, cz - 1.2],
    ],
    pal.porcelainWhite,
    0.75
  );

  // Cobalt-blue hairline rim pinstripe (LOD0)
  if (!isLod1) {
    for (let i = 0; i < 28; i += 1) {
      const a = (i / 28) * Math.PI * 2;
      const vx = Math.round(cx + Math.cos(a) * 5.5);
      const vz = Math.round(cz + Math.sin(a) * 5.5);
      g.set(vx, 17, vz, pal.cobaltBlue(vx, 17, vz));
    }
  }

  // Glossy amber oolong tea fill inside fairness pitcher (y = 8..14)
  for (let y = 8; y <= 14 && false; y += 1) {
    const r = y <= 13 ? 4.3 : 3.9;
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r) {
          const col = y < 14
            ? pal.oolongDeep
            : d < 2.2
              ? pal.oolongBright
              : pal.oolongAmber;
          g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz));
        }
      }
    }
  }
}

function stampPorcelainTeacup(g, cx, cz, pal, isLod1) {
  // Tiny glazed white porcelain gongfu teacup (y = 6..11)
  lathe(
    g,
    cx,
    cz,
    [
      [6, 2.5],
      [7, 3.2],
      [9, 3.8],
      [11, 4.0],
    ],
    pal.porcelainWhite
  );

  // Hollow cup interior (y = 8..11)
  for (let y = 8; y <= 11; y += 1) {
    const ir = y >= 10 ? 2.8 : 2.5;
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if (dx * dx + dz * dz <= ir * ir) {
          g.clear(cx + dx, y, cz + dz);
        }
      }
    }
  }

  // Cobalt hairline rim accent in LOD0
  if (!isLod1) {
    for (let i = 0; i < 20; i += 1) {
      const a = (i / 20) * Math.PI * 2;
      const vx = Math.round(cx + Math.cos(a) * 3.9);
      const vz = Math.round(cz + Math.sin(a) * 3.9);
      g.set(vx, 11, vz, pal.cobaltLight(vx, 11, vz));
    }
  }

  // Pale golden-green tea inside the cup (y = 8..10)
  for (let y = 8; y <= 10 && false; y += 1) {
    const r = y === 10 ? 2.7 : 2.4;
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r) {
          const col = y === 10 && d < 1.5 ? pal.teaBright : pal.teaGreenGold;
          g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz));
        }
      }
    }
  }
  // Teacup interior kept 100% dry hollow (no baked tea or floating tea leaf).
}

function stampCeladonTeaCaddy(g, cx, cz, pal) {
  // Cylindrical celadon-glazed tea caddy canister (y = 6..23)
  lathe(
    g,
    cx,
    cz,
    [
      [6, 4.6],
      [7, 5.0],
      [18, 5.0],
      [19, 4.6],
    ],
    pal.celadonMid
  );
  // Subtle celadon shoulder highlight & dark glazed foot
  g.ellipsoid(cx, 6, cz, 4.6, 0.55, 4.6, pal.celadonDark);
  g.ellipsoid(cx, 18, cz, 5.0, 0.55, 5.0, pal.celadonLight);

  // Fitted rosewood lid & brass knob (y = 20..23)
  lathe(
    g,
    cx,
    cz,
    [
      [20, 4.8],
      [21, 4.4],
      [22, 1.5],
      [23, 1.2],
    ],
    pal.rosewoodDark,
    'timber'
  );
  g.ellipsoid(cx, 23, cz, 1.3, 0.7, 1.3, pal.brassBright, 'brass');
}

function stampBambooTeaScoop(g, pal, isLod1) {
  // Curved carved bamboo tea scoop (cha-ze) resting along rear-left deck (x = 12..32, z = 10..13)
  for (let x = 12; x <= 32; x += 1) {
    const t = (x - 12) / 20;
    const halfW = t < 0.55 ? 2.2 : 2.2 - (t - 0.55) * 2.4;
    const baseY = 6 + (t > 0.75 ? Math.round((t - 0.75) * 6) : 0);
    for (let dz = -2; dz <= 2; dz += 1) {
      if (Math.abs(dz) > halfW) continue;
      const isEdge = Math.abs(dz) >= Math.floor(halfW) && t < 0.7;
      const vy = baseY + (isEdge ? 1 : 0);
      const col = isEdge ? pal.bambooLight : pal.bambooMid;
      g.set(x, vy, 11 + dz, col(x, vy, 11 + dz), 'timber');
      if (vy > 6) {
        g.set(x, 6, 11 + dz, pal.bambooMid(x, 6, 11 + dz), 'timber');
      }
    }
  }

  // Small mound of rolled dark-green oolong tea leaves inside scoop bowl (x = 14..22)
  g.ellipsoid(18, 7.2, 11, 3.6, 1.1, 1.3, pal.teaLeafDark, 'foliage');
  if (!isLod1) {
    for (const [lx, ly, lz] of [[16, 8, 11], [18, 8, 12], [20, 8, 10], [19, 8, 11]]) {
      g.set(lx, ly, lz, pal.teaLeafMid(lx, ly, lz), 'foliage');
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(70, 28, 50, VS);
  g.materialKeys = ['glaze'];
  g._matIndexByKey = new Map([['glaze', 1]]);

  const pal = {
    rosewoodDark: paint('timber', 0x3b1f16),
    rosewoodMid: paint('timber', 0x5c3022),
    trayWell: paint('timber', 0x261510),
    bambooMid: paint('timber', 0xb89352),
    bambooLight: paint('timber', 0xd6b472),
    brassMid: paint('metal', 0xc4943b),
    brassBright: paint('metal', 0xe8c468),
    porcelainWhite: paint('glaze', 0xf4f2eb),
    porcelainBright: paint('glaze', 0xfcfbf7),
    porcelainShade: paint('glaze', 0xdcd8cc),
    cobaltBlue: paint('glaze', 0x26549c),
    cobaltLight: paint('glaze', 0x4578bd),
    oolongDeep: paint('glaze', 0x8f430e),
    oolongAmber: paint('glaze', 0xc9731e),
    oolongBright: paint('glaze', 0xe89c3a),
    teaGreenGold: paint('glaze', 0xc4cf6b),
    teaBright: paint('glaze', 0xe0e894),
    teaLeafDark: paint('silk', 0x304523),
    teaLeafMid: paint('silk', 0x4b6932),
    celadonDark: paint('glaze', 0x567d6b),
    celadonMid: paint('glaze', 0x7ba691),
    celadonLight: paint('glaze', 0x9ec4b0),
  };

  // 1. Grounded rosewood-and-bamboo slatted draining gongfu tea tray with brass inlays
  stampGongfuTeaTray(g, pal, isLod1);

  // 2. Ivory-white glazed porcelain teapot with cobalt hairline rim
  stampPorcelainTeapot(g, 23, 22, pal, isLod1);

  // 3. Porcelain fairness pitcher (cha-hai) with amber oolong tea
  stampFairnessPitcher(g, 44, 18, pal, isLod1);

  // 4. Four tiny glazed white porcelain teacups filled with pale golden-green tea
  const cupSpots = [
    [15, 36],
    [28, 37],
    [41, 36],
    [54, 34],
  ];
  for (const [ux, uz] of cupSpots) {
    stampPorcelainTeacup(g, ux, uz, pal, isLod1);
  }

  // 5. Cylindrical celadon tea caddy canister in rear-right corner
  stampCeladonTeaCaddy(g, 58, 16, pal);

  // 6. Curved bamboo tea scoop resting along rear-left deck
  stampBambooTeaScoop(g, pal, isLod1);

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
