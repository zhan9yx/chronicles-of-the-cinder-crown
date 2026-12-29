/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/cul_p2_honey_glazed_boar_ribs.js
 * Session 4 Phase 2 Wave P2C06 (seat neon04):
 * Thick rustic dark-oak tavern trencher platter with forged-iron end-straps,
 * a curved full rack of glossy amber-mahogany honey-glazed wild boar ribs with
 * seven distinct arched rib bones protruding along the upper edge and caramelized
 * charred edges, sprinkled with toasted sesame seeds and chopped scallions,
 * accompanied by two grilled sweet-corn cob halves, pickled red onion rings,
 * and a small hammered copper bowl of honey-mustard glaze.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_feast_honey_glazed_boar_ribs';

export const spec = Object.freeze({
  id: entryId,
  name: '蜜汁烤野猪排',
  category: 'small_prop',
  subCategory: 'culinary_feast',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.084 }),
  serving: Object.freeze({ portions: 4, style: 'shared_platter' }),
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
        sizeM: Object.freeze([0.44, 0.14, 0.30]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.44, 0.14, 0.30]),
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

function stampTrencherBoard(g, pal, isLod1) {
  // Strictly flat grounded thick dark-oak trencher board at gy = 0..4
  g.box(4, 0, 3, 69, 4, 46, pal.oakMid);
  g.box(5, 0, 2, 68, 4, 47, pal.oakMid);
  g.box(3, 0, 4, 70, 4, 45, pal.oakMid);

  // Darkened grounded underside bevel at gy = 0
  g.box(4, 0, 3, 69, 0, 46, pal.oakDark);

  // Carved juice-groove perimeter channel on top face (y = 4)
  for (let x = 9; x <= 64; x += 1) {
    g.set(x, 4, 6, pal.oakGroove(x, 4, 6));
    g.set(x, 4, 43, pal.oakGroove(x, 4, 43));
  }
  for (let z = 6; z <= 43; z += 1) {
    g.set(9, 4, z, pal.oakGroove(9, 4, z));
    g.set(64, 4, z, pal.oakGroove(64, 4, z));
  }

  // Forged-iron end-straps wrapping left (x = 3..6) and right (x = 67..70) ends
  for (const [x0, x1, handleX] of [[3, 6, 1], [67, 70, 72]]) {
    g.box(x0, 1, 5, x1, 4, 44, pal.iron, 'iron');
    g.box(x0, 4, 5, x1, 5, 44, pal.ironDark, 'iron');
    // Forged side carry handle loop
    strand(
      g,
      [
        [x0 === 3 ? 3 : 70, 3, 18],
        [handleX, 3.5, 19],
        [handleX, 3.5, 30],
        [x0 === 3 ? 3 : 70, 3, 31],
      ],
      pal.ironBright,
      0.85,
      'iron'
    );
    if (!isLod1) {
      for (const rz of [9, 17, 25, 33, 40]) {
        g.set(x0 === 3 ? 5 : 68, 5, rz, pal.ironBright(5, 5, rz), 'iron');
      }
    }
  }
}

function stampBoarRibRack(g, pal, isLod1) {
  // Curved full rack of 7 wild boar ribs spanning x = 11..56, arched along Z
  const numRibs = 7;
  const xStart = 12;
  const xEnd = 54;

  // 1. Sculpt the continuous arched meaty rib slab with 7 plump rib swells
  for (let x = xStart - 2; x <= xEnd + 2; x += 1) {
    const u = (x - xStart) / (xEnd - xStart); // 0..1 across rack length
    const arcZ = 20.5 - Math.sin(u * Math.PI) * 3.8; // gentle concave tavern presentation arc
    // Rib ridge modulation for 7 distinct fused rib lobes
    const ribPhase = u * (numRibs - 1);
    const ribDist = Math.abs(ribPhase - Math.round(ribPhase));
    const swell = Math.cos(Math.min(0.5, ribDist) * Math.PI) * 0.95;

    const isCutEnd = x <= xStart - 1 || x >= xEnd + 1;

    for (let dz = -9; dz <= 9; dz += 1) {
      const vz = Math.round(arcZ + dz);
      if (vz < 6 || vz > 42) continue;

      // Cross-section pitches upward toward rear (-Z) so rib bones rise along rear crest
      const zNorm = dz / 8.5; // -1 (rear bone edge) to +1 (front meaty lip)
      const baseH = 5;
      const archProfile = Math.sqrt(Math.max(0, 1 - zNorm * zNorm * 0.85));
      const rearLift = (1 - zNorm) * 2.4;
      const topY = Math.round(baseH + 6.4 * archProfile + rearLift + swell);

      for (let y = baseH; y <= topY; y += 1) {
        const isTop = y >= topY - 1;
        const isRearEdge = zNorm < -0.68;
        const isFrontEdge = zNorm > 0.72;
        const isValley = ribDist > 0.36;

        let col = pal.ribGlaze;
        if (isCutEnd && y > baseH && y < topY - 1 && Math.abs(zNorm) < 0.7) {
          col = pal.ribMeat;
        } else if (isRearEdge || isFrontEdge || y === baseH) {
          col = pal.ribChar;
        } else if (isValley && isTop) {
          col = pal.ribChar;
        } else if (isTop) {
          col = zNorm < 0.1 ? pal.ribHighlight : pal.ribHoney;
        } else {
          col = pal.ribGlaze;
        }

        g.set(x, y, vz, col(x, y, vz), 'glaze');
      }

      // LOD0 only: toasted sesame seeds & chopped green scallions on glossy honey crown
      if (!isLod1 && Math.abs(zNorm) < 0.62 && !isCutEnd) {
        const h = hash2D(x, vz, 89);
        if (h > 0.935) {
          g.set(x, topY, vz, pal.sesame(x, topY, vz), 'plaster');
        } else if (h > 0.89 && h <= 0.915) {
          const scCol = h > 0.902 ? pal.scallionBright : pal.scallionGreen;
          g.set(x, topY, vz, scCol(x, topY, vz), 'foliage');
        }
      }
    }
  }

  // 2. Sculpt 7 distinct arched rib bones protruding along the upper rear edge
  for (let i = 0; i < numRibs; i += 1) {
    const u = i / (numRibs - 1);
    const rx = xStart + u * (xEnd - xStart);
    const arcZ = 20.5 - Math.sin(u * Math.PI) * 3.8;
    const bz0 = arcZ - 5.5;
    const bz1 = arcZ - 8.2;
    const bz2 = arcZ - 9.8;

    strand(
      g,
      [
        [rx, 13.5, bz0],
        [rx, 16.5, bz1],
        [rx, 18.8, bz2],
      ],
      pal.boneIvory,
      1.05,
      'plaster'
    );
    // Charred amber-brown caramelized bone tip
    g.ellipsoid(rx, 19.2, bz2 - 0.3, 1.0, 0.8, 1.0, pal.boneTip, 'plaster');
  }
}

function stampGrilledCornCob(g, x0, z0, x1, z1, yCenter, pal, isLod1) {
  const dx = x1 - x0;
  const dz = z1 - z0;
  const len = Math.max(1, Math.hypot(dx, dz));
  const steps = Math.ceil(len * 1.4);
  const nx = -dz / len;
  const nz = dx / len;

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const px = x0 + dx * t;
    const pz = z0 + dz * t;
    const isEnd = i <= 1 || i >= steps - 1;
    const r = 3.0 * (1.0 - Math.abs(t - 0.5) * 0.14);

    for (let dy = -3; dy <= 3; dy += 1) {
      for (let s = -3; s <= 3; s += 1) {
        const d = Math.hypot(dy, s);
        if (d > r) continue;
        const vx = Math.round(px + nx * s);
        const vz = Math.round(pz + nz * s);
        const vy = Math.round(yCenter + dy);
        if (vy < 5 || vx < 6 || vx > 67 || vz < 5 || vz > 44) continue;

        if (isEnd && d < 1.8) {
          g.set(vx, vy, vz, pal.cobCore(vx, vy, vz), 'plaster');
        } else {
          // Alternating kernel rows with smoky grill-char flecks
          const kernelRow = Math.floor(t * 9) + Math.floor(Math.atan2(dy, s) * 2.5);
          const charHit = !isLod1 && hash2D(vx, vz + vy * 5, 31) > 0.85 && dy >= 0;
          const col = charHit
            ? pal.cornChar
            : kernelRow % 2 === 0
              ? pal.cornGold
              : pal.cornBright;
          g.set(vx, vy, vz, col(vx, vy, vz), 'plaster');
        }
      }
    }
  }
}

function stampPickledOnionRings(g, pal) {
  const rings = [
    [43, 5, 35, 3.2],
    [47, 6, 37, 2.8],
    [45, 5, 39, 3.0],
    [49, 5, 33, 2.6],
  ];
  for (const [cx, cy, cz, rad] of rings) {
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d >= rad - 1.0 && d <= rad) {
          const vx = cx + dx;
          const vz = cz + dz;
          const col = d > rad - 0.5 ? pal.onionPurple : pal.onionPink;
          g.set(vx, cy, vz, col(vx, cy, vz), 'glaze');
          if (cy > 5) {
            g.set(vx, 5, vz, pal.onionPurple(vx, 5, vz), 'glaze');
          }
        }
      }
    }
  }
}

function stampCopperSauceBowl(g, cx, cz, pal, isLod1) {
  // Small hammered copper bowl of honey-mustard glaze seated solidly at y = 4..11
  lathe(
    g,
    cx,
    cz,
    [
      [4, 4.4],
      [5, 5.4],
      [7, 6.2],
      [10, 6.5],
      [11, 6.3],
    ],
    pal.copper,
    'brass'
  );

  // Rolled copper rim accent
  g.ellipsoid(cx, 11, cz, 6.4, 0.55, 6.4, pal.copperBright, 'brass');

  // Hollow interior (y = 6..11)
  for (let y = 6; y <= 11; y += 1) {
    const ir = y >= 10 ? 4.8 : 4.5;
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        if (dx * dx + dz * dz <= ir * ir) {
          g.clear(cx + dx, y, cz + dz);
        }
      }
    }
  }

  // Glossy honey-mustard glaze fill (y = 6..9)
  for (let y = 6; y <= 9; y += 1) {
    const r = y === 9 ? 4.6 : 4.4;
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r) {
          const isSeed = !isLod1 && y === 9 && hash2D(cx + dx, cz + dz, 67) > 0.92;
          const col = isSeed
            ? pal.ribChar
            : y < 9
              ? pal.mustardAmber
              : d < 2.2
                ? pal.mustardHighlight
                : pal.mustardGold;
          g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz), 'glaze');
        }
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(74, 24, 50, VS);

  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);
  const pal = {
    oakDark: paint('timber', 0x362113),
    oakMid: paint('timber', 0x54341e),
    oakGroove: paint('timber', 0x2b190d),
    ironDark: paint('metal', 0x262a30),
    iron: paint('metal', 0x3c414a),
    ironBright: paint('metal', 0x67707d),
    ribGlaze: paint('glaze', 0x8c2f12),
    ribHoney: paint('glaze', 0xc95a1c),
    ribHighlight: paint('glaze', 0xe8892c),
    ribChar: paint('ashlar', 0x36160c),
    ribMeat: paint('glaze', 0xb56648),
    boneIvory: paint('plaster', 0xe8dcc2),
    boneTip: paint('glaze', 0x6e4326),
    sesame: paint('plaster', 0xf5dfa4),
    scallionGreen: paint('silk', 0x388c36),
    scallionBright: paint('silk', 0x64bd4b),
    cornGold: paint('glaze', 0xf2c22e),
    cornBright: paint('glaze', 0xfae05c),
    cornChar: paint('ashlar', 0x542c12),
    cobCore: paint('plaster', 0xe6d6a8),
    onionPurple: paint('glaze', 0x9c285e),
    onionPink: paint('glaze', 0xd96a9c),
    copper: paint('metal', 0xc26938),
    copperBright: paint('metal', 0xe38f59),
    mustardGold: paint('glaze', 0xd99b26),
    mustardAmber: paint('glaze', 0xb56e14),
    mustardHighlight: paint('glaze', 0xf2c549),
  };

  // 1. Thick rustic dark-oak trencher platter with iron end-straps (gy = 0..5)
  stampTrencherBoard(g, pal, isLod1);

  // 2. Curved full rack of glossy honey-glazed wild boar ribs with 7 arched bones
  stampBoarRibRack(g, pal, isLod1);

  // 3. Two grilled sweet-corn cob halves along front-left of trencher
  stampGrilledCornCob(g, 13, 36, 25, 39, 7.2, pal, isLod1);
  stampGrilledCornCob(g, 27, 39, 38, 36, 7.2, pal, isLod1);

  // 4. Pickled red onion rings tucked beside the ribs and corn
  stampPickledOnionRings(g, pal);

  // 5. Small hammered copper bowl of honey-mustard glaze on front-right
  stampCopperSauceBowl(g, 58, 34, pal, isLod1);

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
