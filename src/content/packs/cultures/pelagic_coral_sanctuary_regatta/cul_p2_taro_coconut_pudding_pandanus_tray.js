/**
 * @file src/content/packs/cultures/pelagic_coral_sanctuary_regatta/cul_p2_taro_coconut_pudding_pandanus_tray.js
 * Session 4 Phase 2 Wave P2C13 (seat neon04):
 * Pelagic Coral Sanctuary woven pandanus-palm and driftwood boat-shaped dessert
 * tray lined with vibrant emerald pandanus leaves; four neatly folded emerald
 * pandanus leaf cups holding layered lavender-purple taro custard and snow-white
 * coconut-cream pudding topped with toasted golden coconut flakes and ruby-pink
 * coral-berry garnishes, plus a carved mother-of-pearl dessert spoon and a small
 * tropical hibiscus blossom on the bow corner.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_pi_dish_taro_coconut_pudding_pandanus_tray';

export const spec = Object.freeze({
  id: entryId,
  name: '斑兰叶椰香芋泥糕盘',
  category: 'small_prop',
  subCategory: 'culinary_pastry',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'chilled', foodSurfaceY: 0.06 }),
  serving: Object.freeze({ portions: 4, style: 'pastry_tray' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['pastry', 'tea_tray', 'plate', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.10, 0.28]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.36, 0.10, 0.28]),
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

function boatHalfWidth(dx, halfLen, maxHalfW) {
  const u = Math.abs(dx) / halfLen;
  if (u >= 1.0) return 0;
  // Graceful pointed-oval canoe/boat hull silhouette
  return maxHalfW * Math.pow(1.0 - u * u, 0.72);
}

function stampWovenBoatTray(g, cx, cz, pal, isLod1) {
  // Strictly flat grounded woven pandanus-palm & driftwood base at gy = 0..5
  for (let y = 0; y <= 5; y += 1) {
    const halfLen = y === 0 ? 24.0 : 25.0 + y * 0.65;
    const maxHalfW = y === 0 ? 17.5 : 18.2 + y * 0.62;

    for (let x = 1; x <= 58; x += 1) {
      const dx = x - cx;
      const hw = boatHalfWidth(dx, halfLen, maxHalfW);
      if (hw < 0.8) continue;

      const innerLen = Math.max(1, halfLen - 2.6);
      const innerW = Math.max(0, boatHalfWidth(dx, innerLen, maxHalfW - 2.4));

      for (let z = Math.floor(cz - hw); z <= Math.ceil(cz + hw); z += 1) {
        const dz = Math.abs(z - cz);
        if (dz > hw) continue;

        if (y >= 3 && dz < innerW) {
          // Inside hollow tray well: line y = 3 with emerald pandanus leaf mat
          if (y === 3) {
            const isVein = !isLod1 && ((x + z) % 5 === 0);
            const leafCol = isVein
              ? pal.pandanVein
              : (x + z) % 2 === 0
                ? pal.pandanMid
                : pal.pandanDeep;
            g.set(x, y, z, leafCol(x, y, z), 'foliage');
          }
          continue;
        }

        if (y === 5) {
          // Salt-bleached driftwood gunwale rim capping the boat edge
          const col = Math.abs(dx) > 19 ? pal.driftLight : pal.driftwood;
          g.set(x, y, z, col(x, y, z));
        } else if (y === 0) {
          // Flat grounded driftwood keel & palm bottom
          g.set(x, y, z, pal.palmDark(x, y, z), 'timber');
        } else {
          // Woven pandanus-palm basket weave sides
          const weave = (Math.floor(x / 2) + y + Math.floor(z / 2)) % 2 === 0;
          const col = weave ? pal.palmLight : pal.palmMid;
          g.set(x, y, z, col(x, y, z), 'thatch');
        }
      }
    }
  }

  // Gently upturned driftwood bow & stern prow tips at x = 2..5 and x = 54..57 (y = 5..7)
  for (const side of [-1, 1]) {
    const tipX = cx + side * 27.5;
    strand(
      g,
      [
        [cx + side * 23.5, 5, cz],
        [cx + side * 26.0, 6.2, cz],
        [tipX, 7.2, cz],
      ],
      pal.driftLight,
      1.2
    );
  }
}

function stampPandanusPuddingCup(g, cx, cz, pal, isLod1) {
  // Neatly folded square emerald pandanus leaf cup (11x11 footprint, y = 4..10)
  const r = 5;
  for (let y = 4; y <= 10; y += 1) {
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const isWall = Math.abs(dx) === r || Math.abs(dz) === r;
        const isCorner = Math.abs(dx) === r && Math.abs(dz) === r;
        const vx = cx + dx;
        const vz = cz + dz;

        if (isWall) {
          // Folded emerald pandanus leaf walls with pleated corner tucks
          const col = isCorner
            ? pal.pandanDeep
            : y === 10
              ? pal.pandanVein
              : (y % 2 === 0 ? pal.pandanMid : pal.pandanDeep);
          g.set(vx, y, vz, col(vx, y, vz), 'foliage');
        } else if (y === 4) {
          g.set(vx, y, vz, pal.pandanDeep(vx, y, vz), 'foliage');
        } else if (y >= 5 && y <= 7) {
          // Lower layer: rich lavender-purple taro custard
          const col = y === 7 ? pal.taroLight : y === 6 ? pal.taroMid : pal.taroDeep;
          g.set(vx, y, vz, col(vx, y, vz), 'plaster');
        } else if (y >= 8 && y <= 10) {
          // Upper layer: snow-white coconut-cream pudding peaking at y = 10 (0.06m)
          const edgePeek = y === 8 && (Math.abs(dx) === r - 1 || Math.abs(dz) === r - 1);
          const col = edgePeek
            ? pal.taroLight
            : y === 10
              ? pal.cocoWhite
              : pal.cocoCream;
          g.set(vx, y, vz, col(vx, y, vz), 'plaster');
        }
      }
    }
  }

  // Tiny folded leaf corner pleats rising slightly at y = 11 on two opposite corners
  g.set(cx - r, 11, cz - r, pal.pandanMid(cx - r, 11, cz - r), 'foliage');
  g.set(cx + r, 11, cz + r, pal.pandanMid(cx + r, 11, cz + r), 'foliage');

  // Ruby-pink coral-berry garnishes perched in the center of the coconut-cream surface
  g.ellipsoid(cx - 0.8, 11, cz - 0.5, 1.35, 1.05, 1.35, pal.berryRuby, 'glaze');
  g.set(cx - 1, 12, cz - 1, pal.berryBright(cx - 1, 12, cz - 1), 'glaze');
  g.ellipsoid(cx + 1.4, 11, cz + 0.9, 1.15, 0.95, 1.15, pal.berryBright, 'glaze');

  // Tiny pandanus garnish leaf tucked beside the ruby berries
  g.set(cx + 1, 11, cz - 2, pal.pandanVein(cx + 1, 11, cz - 2), 'foliage');

  // LOD0 only: toasted golden coconut flakes sprinkled across the white coconut pudding
  if (!isLod1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if (Math.hypot(dx, dz) < 1.8) continue;
        const h = hash2D(cx + dx, cz + dz, 47);
        if (h > 0.82) {
          const col = h > 0.91 ? pal.flakeToast : pal.flakeGold;
          g.set(cx + dx, 10, cz + dz, col(cx + dx, 10, cz + dz), 'plaster');
        }
      }
    }
  }
}

function stampMotherOfPearlSpoon(g, pal) {
  // Carved mother-of-pearl dessert spoon resting along the left bow deck (x = 7..14, z = 19..33)
  // Oval spoon bowl at (11, 29)
  for (let dz = -3; dz <= 3; dz += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const d2 = (dx * dx) / 4.8 + (dz * dz) / 9.0;
      if (d2 > 1.0) continue;
      const vx = 11 + dx;
      const vz = 29 + dz;
      const vy = d2 > 0.55 ? 5 : 4;
      const col = d2 > 0.55
        ? pal.nacrePearl
        : dx < 0
          ? pal.nacreAqua
          : pal.nacrePink;
      g.set(vx, vy, vz, col(vx, vy, vz), 'glaze');
      if (vy === 5) {
        g.set(vx, 4, vz, pal.nacreAqua(vx, 4, vz), 'glaze');
      }
    }
  }

  // Slender curved mother-of-pearl handle extending forward toward the left bow
  strand(
    g,
    [
      [11, 5, 26],
      [11, 5, 22],
      [10, 5, 18],
      [10, 6, 15],
    ],
    pal.nacrePearl,
    0.55,
    'glaze'
  );
  // Subtle rounded pearly finial on handle tip via lathe
  lathe(g, 10, 15, [[5, 0.9], [6, 0.7]], pal.nacrePink, 'glaze');
}

function stampTropicalHibiscusBlossom(g, cx, cz, yBase, pal, isLod1) {
  // Backing glossy emerald leaves beneath the hibiscus blossom
  g.ellipsoid(cx - 1.5, yBase, cz - 2.5, 3.2, 0.7, 2.0, pal.pandanDeep, 'foliage');
  g.ellipsoid(cx + 1.8, yBase, cz + 2.2, 3.0, 0.7, 2.0, pal.pandanMid, 'foliage');

  // Five ruffled coral-crimson tropical hibiscus petals radiating around center
  for (let p = 0; p < 5; p += 1) {
    const a = (p / 5) * Math.PI * 2 + 0.3;
    const px = cx + Math.cos(a) * 2.4;
    const pz = cz + Math.sin(a) * 2.4;
    g.ellipsoid(px, yBase + 1.4, pz, 2.1, 0.85, 2.1, p % 2 === 0 ? pal.hibiscusRed : pal.hibiscusBright, 'foliage');
  }

  // Deep ruby throat & projecting golden stamen column
  g.ellipsoid(cx, yBase + 1.8, cz, 1.3, 0.9, 1.3, pal.hibiscusCore, 'foliage');
  strand(g, [[cx, yBase + 2, cz], [cx, yBase + 4.5, cz]], pal.stamenGold, 0.55, 'plaster');
  if (!isLod1) {
    g.set(cx + 1, yBase + 4, cz, pal.stamenGold(cx + 1, yBase + 4, cz), 'plaster');
    g.set(cx - 1, yBase + 4, cz, pal.stamenGold(cx - 1, yBase + 4, cz), 'plaster');
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(60, 18, 48, VS);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const pal = {
    palmDark: paint('timber', 0x7d5f34),
    palmMid: paint('timber', 0xa8844c),
    palmLight: paint('timber', 0xc9a86b),
    driftwood: paint('timber', 0x998b78),
    driftLight: paint('timber', 0xb5a996),
    pandanDeep: paint('silk', 0x1a5e2e),
    pandanMid: paint('silk', 0x2c8541),
    pandanVein: paint('silk', 0x52b55c),
    taroDeep: paint('glaze', 0x78488c),
    taroMid: paint('glaze', 0x9b6bb0),
    taroLight: paint('glaze', 0xb88ecc),
    cocoWhite: paint('plaster', 0xfaf7f0),
    cocoCream: paint('plaster', 0xebe4d5),
    flakeGold: paint('glaze', 0xdba046),
    flakeToast: paint('glaze', 0xb37424),
    berryRuby: paint('glaze', 0xd92b5e),
    berryBright: paint('glaze', 0xf5628b),
    nacrePearl: paint('glaze', 0xedf2f4),
    nacreAqua: paint('glaze', 0x9adbd8),
    nacrePink: paint('glaze', 0xe8c5d8),
    hibiscusCore: paint('glaze', 0xa81838),
    hibiscusRed: paint('silk', 0xe33054),
    hibiscusBright: paint('silk', 0xf76580),
    stamenGold: paint('glaze', 0xf7cc3b),
  };

  // 1. Flat grounded woven pandanus-palm & driftwood boat-shaped tray lined with emerald leaves
  stampWovenBoatTray(g, 29.5, 23.5, pal, isLod1);

  // 2. Four neatly folded emerald pandanus leaf cups with taro & coconut-cream pudding
  const cupCenters = [
    [22, 17],
    [36, 17],
    [22, 30],
    [36, 30],
  ];
  for (const [ux, uz] of cupCenters) {
    stampPandanusPuddingCup(g, ux, uz, pal, isLod1);
  }

  // 3. Carved mother-of-pearl dessert spoon on the left deck
  stampMotherOfPearlSpoon(g, pal);

  // 4. Small tropical hibiscus blossom on the right bow corner
  stampTropicalHibiscusBlossom(g, 48, 24, 5, pal, isLod1);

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
