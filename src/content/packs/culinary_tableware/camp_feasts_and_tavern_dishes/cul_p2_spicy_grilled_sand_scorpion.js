/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/cul_p2_spicy_grilled_sand_scorpion.js
 * Session 4 Phase 2 Wave P2C09 (seat neon04):
 * Sun-baked ochre terracotta desert platter with geometric turquoise rim band,
 * holding a bed of blistered flatbread and charred red chili peppers, two crisp
 * roasted crimson-amber desert sand scorpions on bamboo skewers with articulated
 * segmented shells, blunt dining-trimmed curled tails (stinger tips removed),
 * twin roasted pincers, cumin/paprika/sesame spice dusting, fresh lime wedges,
 * and a cooling mint yogurt dip cup.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_feast_spicy_grilled_sand_scorpion';

export const spec = Object.freeze({
  id: entryId,
  name: '香辣烤沙蝎',
  category: 'small_prop',
  subCategory: 'culinary_feast',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.072 }),
  serving: Object.freeze({ portions: 2, style: 'shared_platter' }),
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
        sizeM: Object.freeze([0.38, 0.12, 0.30]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.38, 0.12, 0.30]),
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

function stampDesertTerracottaPlatter(g, cx, cz, pal) {
  // Strictly flat grounded sun-baked terracotta foot at gy = 0..1
  g.ellipsoid(cx, 0, cz, 26.2, 0.55, 19.2, pal.terraFoot);
  g.ellipsoid(cx, 1, cz, 27.4, 0.55, 20.2, pal.terraFoot);

  // Flared oval terracotta platter walls (y = 2..6)
  for (let y = 2; y <= 6; y += 1) {
    const t = (y - 2) / 4;
    const rx = 28.0 + t * 2.2;
    const rz = 20.8 + t * 2.0;
    const col = y >= 5 ? pal.terraWarm : pal.terraOchre;
    g.ellipsoid(cx, y, cz, rx, 0.55, rz, col);
  }

  // Hollow serving well (y = 4..6) & geometric turquoise rim band on outer lip (y = 5..6)
  for (let z = 1; z <= 48; z += 1) {
    for (let x = 1; x <= 62; x += 1) {
      const nx = (x - cx) / 30.2;
      const nz = (z - cz) / 22.8;
      const r = Math.hypot(nx, nz);

      if (r <= 0.82) {
        g.clear(x, 4, z);
        g.clear(x, 5, z);
        g.clear(x, 6, z);
        g.set(x, 3, z, pal.terraOchre(x, 3, z));
      } else if (r <= 0.99) {
        // Geometric desert turquoise band with stepped diamond motif on rim
        const theta = Math.atan2(nz, nx);
        const seg = Math.floor(((theta + Math.PI) / (Math.PI * 2)) * 28);
        const isOuterLip = r > 0.94;
        const isInnerLine = r < 0.86;
        let rimCol = pal.turqMid;
        if (isOuterLip || isInnerLine) {
          rimCol = pal.terraDark;
        } else if (seg % 2 === 0) {
          rimCol = pal.turqBright;
        } else if (r > 0.89 && r < 0.92) {
          rimCol = pal.terraWarm;
        }
        g.set(x, 6, z, rimCol(x, 6, z));
        g.set(x, 5, z, pal.turqMid(x, 5, z));
      }
    }
  }
}

function stampBlisteredFlatbread(g, cx, cz, pal, isLod1) {
  // Oval blistered desert flatbread lining the platter well (y = 4..6)
  const rx = 21.5;
  const rz = 14.5;
  for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z += 1) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x += 1) {
      if (Math.hypot(x - 49, z - 32) < 6.4) continue; // clear seat for yogurt cup
      const nx = (x - cx) / rx;
      const nz = (z - cz) / rz;
      const angle = Math.atan2(nz, nx);
      const edgeWobble = 0.06 * Math.sin(angle * 7 + 0.5);
      const r = Math.hypot(nx, nz);
      if (r > 1.0 + edgeWobble) continue;

      const blister = Math.sin(x * 0.65) * Math.cos(z * 0.72);
      const topY = blister > 0.55 && r < 0.85 ? 6 : 5;
      for (let y = 4; y <= topY; y += 1) {
        const isCharBubble = !isLod1 && y === 6 && blister > 0.78;
        const col = isCharBubble
          ? pal.breadChar
          : r > 0.84
            ? pal.breadWarm
            : pal.breadBase;
        g.set(x, y, z, col(x, y, z));
      }
    }
  }
}

function stampRoastedSandScorpion(g, cx, cz, yBase, dir, pal, isLod1) {
  // dir = 1: head/pincers toward +X, curled tail at -X
  // dir = -1: head/pincers toward -X, curled tail at +X

  // 1. Toasted bamboo skewer running cleanly through the scorpion body
  const skStart = [cx - 21 * dir, yBase + 1, cz];
  const skEnd = [cx + 19 * dir, yBase + 1, cz];
  strand(g, [skStart, skEnd], pal.bamboo, 0.55, 'timber');
  // Subtle toasted dark bamboo grip end
  g.box(
    Math.round(cx - 21 * dir),
    yBase + 1,
    cz,
    Math.round(cx - 18 * dir),
    yBase + 1,
    cz,
    pal.bambooChar,
    'timber'
  );

  // 2. Articulated segmented roasted carapace & mesosoma (7 overlapping tergite plates)
  for (let seg = 0; seg < 7; seg += 1) {
    const t = seg / 6; // 0 = rear abdomen, 1 = broad cephalothorax head
    const sx = cx + (-9.5 + t * 18.0) * dir;
    const widthProfile = Math.sin((0.18 + t * 0.72) * Math.PI);
    const rx = 2.0;
    const rz = 2.2 + widthProfile * 2.5;
    const ry = 2.2 + widthProfile * 1.4;
    const sy = yBase + ry * 0.85;

    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy += 1) {
      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          const d2 = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) + (dz * dz) / (rz * rz);
          if (d2 > 1.0) continue;
          const vx = Math.round(sx + dx);
          const vy = Math.round(sy + dy);
          const vz = Math.round(cz + dz);
          if (vy < yBase || vy > 16 || vx < 6 || vx > 57 || vz < 6 || vz > 43) continue;

          const isPlateSeam = dx * dir === -2;
          const isDorsalRidge = Math.abs(dz) <= 1 && dy > ry * 0.55;
          let col = pal.scorpAmber;
          if (isPlateSeam) {
            col = pal.scorpChar;
          } else if (isDorsalRidge) {
            col = pal.scorpHighlight;
          } else if (Math.abs(dz) > rz * 0.65) {
            col = pal.scorpCrimson;
          }
          g.set(vx, vy, vz, col(vx, vy, vz));
        }
      }
    }

    // LOD0 only: cumin, paprika & toasted sesame spice dusting on roasted shell
    if (!isLod1) {
      const topY = Math.round(sy + ry);
      for (let dz = -2; dz <= 2; dz += 1) {
        const vx = Math.round(sx);
        const vz = Math.round(cz + dz);
        const h = hash2D(vx, vz + seg * 11, 71);
        if (h > 0.84) {
          g.set(vx, topY, vz, pal.sesame(vx, topY, vz));
        } else if (h > 0.68 && h <= 0.78) {
          g.set(vx, topY, vz, pal.paprikaRed(vx, topY, vz));
        } else if (h > 0.52 && h <= 0.60) {
          g.set(vx, topY, vz, pal.cuminDust(vx, topY, vz));
        }
      }
    }
  }

  // 3. Curled articulated tail (metasoma) arching upward with stinger tip removed for dining!
  const tailJoints = [
    [cx - 10.5 * dir, yBase + 2.2, cz, 1.8],
    [cx - 13.5 * dir, yBase + 4.4, cz, 1.5],
    [cx - 14.5 * dir, yBase + 7.0, cz, 1.35],
    [cx - 12.2 * dir, yBase + 8.6, cz, 1.2], // Blunt trimmed end segment (stinger safely removed)
  ];
  for (let i = 0; i < tailJoints.length; i += 1) {
    const [tx, ty, tz, rad] = tailJoints[i];
    const col = i === tailJoints.length - 1
      ? pal.scorpChar // Charred blunt trimmed dining end
      : i % 2 === 0
        ? pal.scorpAmber
        : pal.scorpCrimson;
    g.ellipsoid(tx, ty, tz, rad, rad * 0.9, rad, col);
    if (i > 0) {
      const prev = tailJoints[i - 1];
      strand(g, [[prev[0], prev[1], prev[2]], [tx, ty, tz]], pal.scorpHighlight, 0.85);
    }
  }

  // 4. Twin roasted pincers (pedipalps) curving forward on either side of the head
  for (const side of [-1, 1]) {
    const armPts = [
      [cx + 8.0 * dir, yBase + 2.0, cz + side * 2.6],
      [cx + 12.5 * dir, yBase + 2.2, cz + side * 5.2],
      [cx + 16.5 * dir, yBase + 2.4, cz + side * 4.4],
    ];
    strand(g, armPts, pal.scorpCrimson, 0.85);
    // Plump roasted pincer claw palm
    const px = cx + 16.8 * dir;
    const pz = cz + side * 3.8;
    g.ellipsoid(px, yBase + 2.4, pz, 2.2, 1.3, 1.5, pal.scorpHighlight);
    // Split outer & inner pincer tips
    strand(
      g,
      [
        [px, yBase + 2.4, pz],
        [px + 3.2 * dir, yBase + 2.6, pz - side * 1.4],
      ],
      pal.scorpChar,
      0.6
    );
    strand(
      g,
      [
        [px, yBase + 2.4, pz],
        [px + 2.8 * dir, yBase + 2.4, pz + side * 0.6],
      ],
      pal.scorpAmber,
      0.55
    );
  }

  // 5. Three pairs of roasted articulated walking legs tucked onto the flatbread
  const legOffsets = isLod1 ? [-3, 3] : [-5, -1, 3];
  for (const ox of legOffsets) {
    for (const side of [-1, 1]) {
      strand(
        g,
        [
          [cx + ox * dir, yBase + 1.5, cz + side * 3.2],
          [cx + (ox - 1.5) * dir, yBase + 2.0, cz + side * 5.6],
          [cx + (ox - 2.5) * dir, yBase + 0.5, cz + side * 6.8],
        ],
        pal.scorpChar,
        0.5
      );
    }
  }
}

function stampLimeWedge(g, cx, yBase, cz, angle, pal) {
  const ca = Math.cos(angle);
  const sa = Math.sin(angle);
  for (let dy = 0; dy <= 4; dy += 1) {
    const halfLen = Math.max(1, 4 - Math.floor(dy * 0.7));
    const col = dy === 0 ? pal.limeRind : dy === 1 ? pal.limePith : pal.limePulp;
    strand(
      g,
      [
        [cx - ca * halfLen, yBase + dy, cz - sa * halfLen],
        [cx + ca * halfLen, yBase + dy, cz + sa * halfLen],
      ],
      col,
      dy <= 1 ? 1.05 : 0.75
    );
  }
}

function stampMintYogurtCup(g, cx, cz, pal, isLod1) {
  // Small turquoise-and-ochre desert ceramic dip cup seated solidly at y = 4..11
  lathe(
    g,
    cx,
    cz,
    [
      [4, 4.2],
      [5, 5.0],
      [7, 5.7],
      [10, 6.0],
      [11, 5.8],
    ],
    pal.turqMid
  );

  // Contrasting terracotta-ochre rim band
  g.ellipsoid(cx, 11, cz, 5.9, 0.55, 5.9, pal.terraWarm);

  // Hollow interior (y = 6..11)
  for (let y = 6; y <= 11; y += 1) {
    const ir = y >= 10 ? 4.4 : 4.1;
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        if (dx * dx + dz * dz <= ir * ir) {
          g.clear(cx + dx, y, cz + dz);
        }
      }
    }
  }

  // Cooling creamy white-ivory mint yogurt dip (y = 6..10)
  for (let y = 6; y <= 10; y += 1) {
    const r = y === 10 ? 3.8 : 4.2;
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r) {
          const col = y === 10 && d < 2.2 ? pal.yogurtWhite : pal.yogurtCream;
          g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz));
        }
      }
    }
  }

  // Fresh green mint leaf garnish perched atop the yogurt
  strand(g, [[cx - 2, 10, cz], [cx, 11, cz], [cx + 2, 10, cz + 1]], pal.mintGreen, 0.7, 'foliage');
  if (!isLod1) {
    g.set(cx, 11, cz - 1, pal.mintBright(cx, 11, cz - 1), 'foliage');
    g.set(cx + 1, 11, cz, pal.mintBright(cx + 1, 11, cz), 'foliage');
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(64, 22, 50, VS);
  g.materialKeys = ['tile'];
  g._matIndexByKey = new Map([['tile', 1]]);
  let activeMat = 'tile';
  const _origSet = g.set.bind(g);
  const _origEllipsoid = g.ellipsoid.bind(g);
  g.set = (x, y, z, c, m) => _origSet(x, y, z, c, m === undefined || m === 1 ? activeMat : m);
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, c, m) => _origEllipsoid(cx, cy, cz, rx, ry, rz, c, m === undefined || m === 1 ? activeMat : m);

  const pal = {
    terraFoot: paint('ashlar', 0x995834),
    terraOchre: paint('plaster', 0xc97b42),
    terraWarm: paint('plaster', 0xd99254),
    terraDark: paint('ashlar', 0x733a1d),
    turqMid: paint('glaze', 0x268f94),
    turqBright: paint('glaze', 0x45bab8),
    breadBase: paint('plaster', 0xdfb97a),
    breadWarm: paint('plaster', 0xc99a54),
    breadChar: paint('ashlar', 0x4a2914),
    bamboo: paint('timber', 0xd6b672),
    bambooChar: paint('timber', 0x7d572a),
    scorpAmber: paint('scale', 0xc94b1a),
    scorpCrimson: paint('scale', 0x992610),
    scorpHighlight: paint('scale', 0xe87b2c),
    scorpChar: paint('ashlar', 0x4a160a),
    cuminDust: paint('plaster', 0xa87628),
    paprikaRed: paint('plaster', 0xd43818),
    sesame: paint('plaster', 0xf5e2ad),
    chiliRed: paint('glaze', 0xc91e16),
    chiliChar: paint('ashlar', 0x3b120c),
    chiliStem: paint('silk', 0x396324),
    limeRind: paint('silk', 0x2f7d24),
    limePith: paint('plaster', 0xdfedd1),
    limePulp: paint('glaze', 0x8fd142),
    yogurtWhite: paint('plaster', 0xf7f5eb),
    yogurtCream: paint('plaster', 0xe8e4d3),
    mintGreen: paint('silk', 0x2e8c3c),
    mintBright: paint('silk', 0x52bd59),
  };

  // 1. Grounded sun-baked ochre terracotta desert platter with geometric turquoise rim
  activeMat = 'tile';
  stampDesertTerracottaPlatter(g, 31.5, 24.5, pal);

  // 2. Bed of blistered flatbread
  activeMat = 'plaster';
  stampBlisteredFlatbread(g, 28.5, 23.5, pal, isLod1);

  // 3. Charred red chili peppers tucked around the flatbread
  const chilies = [
    [[14, 6, 12], [20, 7, 10], [26, 6, 11]],
    [[35, 6, 11], [41, 7, 12], [46, 6, 15]],
    [[29, 6, 37], [35, 7, 38], [40, 6, 37]],
  ];
  for (const pts of chilies) {
    strand(g, pts, pal.chiliRed, 0.8, 'foliage');
    g.set(Math.round(pts[1][0]), Math.round(pts[1][1] + 1), Math.round(pts[1][2]), pal.chiliChar(pts[1][0], pts[1][1], pts[1][2]), 'foliage');
    g.set(Math.round(pts[0][0]), Math.round(pts[0][1]), Math.round(pts[0][2]), pal.chiliStem(pts[0][0], pts[0][1], pts[0][2]), 'foliage');
  }

  // 4. Two crisp roasted crimson-amber desert sand scorpions on bamboo skewers
  activeMat = 'scale';
  stampRoastedSandScorpion(g, 29, 17, 6, 1, pal, isLod1);
  stampRoastedSandScorpion(g, 26, 29, 6, -1, pal, isLod1);

  // 5. Two fresh green lime wedges tucked along the front-left of the platter
  activeMat = 'foliage';
  stampLimeWedge(g, 16, 6, 36, 0.55, pal);
  stampLimeWedge(g, 24, 6, 39, -0.25, pal);

  // 6. Cooling mint yogurt dip cup on the front-right of the platter
  activeMat = 'glaze';
  stampMintYogurtCup(g, 49, 32, pal, isLod1);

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
