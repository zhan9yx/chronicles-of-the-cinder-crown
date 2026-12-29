/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/cul_p2_unclaimed_waystation_trunk.js
 * Pack: pack_c11_living_world_story_props_and_clues
 * Unclaimed waystation steamer travel trunk: flat grounded oak-and-iron base skids at
 * gy = 0, weathered domed trunk bound in scuffed oxblood leather, horizontal ash wood
 * protective slats, brass corner bumpers, twin buckled saddle-leather straps wrapped
 * around the body, heavy forged iron lockplate and side bail handles, faded parchment
 * waystation shipping labels and wax stamps adhered to the domed lid, and a dangling
 * hemp-tied parchment claim tag hanging at the front-right handle ring.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../../core/authoring/PortDeclarations.js';

export const entryId = 'c11_sty_unclaimed_waystation_trunk';

export const spec = Object.freeze({
  id: entryId,
  name: '驿站无人认领旧箱',
  category: 'furnishing',
  subCategory: 'story_trunk',
  voxelSizeMeters: 0.012,
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'travel_trunk',
  storageProfile: Object.freeze({ kind: 'travel_trunk', slots: 6 }),
  articulationMetadata: Object.freeze({ lidHinge: 'rear_top_edge', state: 'buckled_closed' }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_waystation_trunk_front',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.68 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.34, z: 0.22 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.76 }) }),
    }),
  ]),
});

export const atomicSpec = hostSpec(
  {
    id: 'trunk_storage',
    kind: 'storage',
    socket: 'sock_waystation_trunk_front',
    at: [0, 0.24, 0],
    slots: 6,
    accepts: ['book', 'curio', 'coin_pouch', 'wax_seal', 'bottle', 'small_prop'],
  },
  {
    id: 'trunk_shipping_tag',
    kind: 'clue',
    socket: 'sock_waystation_trunk_front',
    at: [0.18, 0.32, 0.22],
  }
);

const VS = 0.012;
const GRID_W = 72;
const GRID_H = 44;
const GRID_D = 44;
const CX = 36;
const CZ = 22;

const BODY_HX = 29;
const BODY_HZ = 15;
const SEAM_Y = 26;

function hash2D(x, z, seed) {
  let h = ((Math.round(x) * 374761393) ^ (Math.round(z) * 668265263) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Computes the barrel-vaulted steamer lid surface Y for offset dz from CZ.
 */
function lidSurfaceY(dz) {
  const t = Math.min(1, Math.abs(dz) / (BODY_HZ + 0.6));
  return SEAM_Y + 1 + Math.round(11.2 * Math.sqrt(Math.max(0, 1 - t * t)));
}

/**
 * Builds the flat grounded oak-and-iron base skids (gy = 0..2, bufMinY = 0),
 * scuffed oxblood leather trunk box, and barrel-vaulted domed steamer lid.
 */
function buildTrunkBodyAndLid(g, pal) {
  // 1. Grounded oak-and-iron base skids at gy = 0..2 (bufMinY = 0)
  for (const sz of [CZ - BODY_HZ + 1, CZ + BODY_HZ - 1]) {
    g.box(CX - BODY_HX, 0, sz - 1, CX + BODY_HX, 2, sz + 1, pal.oakSkid, 'timber');
    // Forged iron wear shoes at the skid corners (gy = 0..1)
    for (const side of [-1, 1]) {
      const sx = CX + side * (BODY_HX - 2);
      g.box(sx - 2, 0, sz - 1, sx + 2, 1, sz + 1, pal.ironDark, 'forged_metal');
    }
  }
  // Transverse oak cross-battens under the trunk bottom (gy = 1..2)
  for (const sx of [CX - 20, CX, CX + 20]) {
    g.box(sx - 1, 1, CZ - BODY_HZ + 2, sx + 1, 2, CZ + BODY_HZ - 2, pal.oakSkidDark, 'timber');
  }

  // 2. Lower scuffed oxblood leather trunk body (gy = 3..SEAM_Y - 1)
  g.box(
    CX - BODY_HX,
    3,
    CZ - BODY_HZ,
    CX + BODY_HX,
    SEAM_Y - 1,
    CZ + BODY_HZ,
    (x, y, z) => {
      const onOuter = Math.abs(x - CX) >= BODY_HX - 1 || Math.abs(z - CZ) >= BODY_HZ - 1;
      if (!onOuter) return 0x451715;
      // Subtle weathered corner scuffing near base and edges
      const edgeProx = Math.abs(x - CX) > BODY_HX - 5 && y < 9;
      if (edgeProx && hash2D(x, z + y, 17) > 0.65) return pal.oxbloodScuff(x, y, z);
      return y <= 6 ? pal.oxbloodDark(x, y, z) : pal.oxbloodMid(x, y, z);
    },
    'fabric'
  );

  // Dark recessed iron lid-closing valence seam at gy = SEAM_Y
  g.box(CX - BODY_HX, SEAM_Y, CZ - BODY_HZ, CX + BODY_HX, SEAM_Y, CZ + BODY_HZ, pal.ironDark, 'forged_metal');

  // 3. Barrel-vaulted domed steamer lid (gy = SEAM_Y + 1 .. 38)
  for (let dz = -BODY_HZ; dz <= BODY_HZ; dz += 1) {
    const topY = lidSurfaceY(dz);
    const z = CZ + dz;
    g.box(CX - BODY_HX, SEAM_Y + 1, z, CX + BODY_HX, topY, z, (x, y, cz) => {
      if (y >= topY - 1) {
        return Math.abs(dz) > 10 ? pal.oxbloodDark(x, y, cz) : pal.oxbloodMid(x, y, cz);
      }
      return Math.abs(x - CX) >= BODY_HX - 1 ? pal.oxbloodDark(x, y, cz) : 0x451715;
    }, 'fabric');
  }
}

/**
 * Adds horizontal ash wood protective slats across the lower body and domed lid,
 * plus brass corner bumpers and tiny brass nails (LOD0).
 */
function buildAshSlatsAndBrassBumpers(g, pal, isLod1) {
  // 1. Two horizontal ash wood slats wrapping around front, back, and sides of lower body
  const bodySlatYs = [
    [9, 11],
    [18, 20],
  ];
  for (const [y0, y1] of bodySlatYs) {
    g.box(CX - BODY_HX, y0, CZ + BODY_HZ + 1, CX + BODY_HX, y1, CZ + BODY_HZ + 1, pal.ashWood, 'timber');
    g.box(CX - BODY_HX, y0, CZ - BODY_HZ - 1, CX + BODY_HX, y1, CZ - BODY_HZ - 1, pal.ashWood, 'timber');
    g.box(CX - BODY_HX - 1, y0, CZ - BODY_HZ, CX - BODY_HX - 1, y1, CZ + BODY_HZ, pal.ashWoodDark, 'timber');
    g.box(CX + BODY_HX + 1, y0, CZ - BODY_HZ, CX + BODY_HX + 1, y1, CZ + BODY_HZ, pal.ashWoodDark, 'timber');

    // Tiny brass tack nails along the front & back slats (LOD0 only)
    if (!isLod1) {
      for (let x = CX - BODY_HX + 4; x <= CX + BODY_HX - 4; x += 6) {
        g.set(x, y0 + 1, CZ + BODY_HZ + 1, pal.brassBright(x, y0 + 1, CZ + BODY_HZ + 1), 'brass');
        g.set(x, y0 + 1, CZ - BODY_HZ - 1, pal.brassBright(x, y0 + 1, CZ - BODY_HZ - 1), 'brass');
      }
    }
  }

  // 2. Three longitudinal ash wood slats running across the arched domed lid
  const lidSlatDzs = [-10, 0, 10];
  for (const dz of lidSlatDzs) {
    for (let zOff = -1; zOff <= 1; zOff += 1) {
      const z = CZ + dz + zOff;
      const sy = lidSurfaceY(dz + zOff) + 1;
      g.box(CX - BODY_HX, sy, z, CX + BODY_HX, sy, z, pal.ashWood, 'timber');
      // Small brass rivets along top lid slats (LOD0 only)
      if (!isLod1 && zOff === 0) {
        for (let x = CX - BODY_HX + 4; x <= CX + BODY_HX - 4; x += 7) {
          g.set(x, sy, z, pal.brassBright(x, sy, z), 'brass');
        }
      }
    }
  }

  // 3. Heavy wrapped brass corner bumpers at all 4 bottom corners & 4 lid-seam corners
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const bx0 = sx < 0 ? CX - BODY_HX - 1 : CX + BODY_HX - 3;
      const bx1 = sx < 0 ? CX - BODY_HX + 3 : CX + BODY_HX + 1;
      const bz0 = sz < 0 ? CZ - BODY_HZ - 1 : CZ + BODY_HZ - 3;
      const bz1 = sz < 0 ? CZ - BODY_HZ + 3 : CZ + BODY_HZ + 1;

      // Bottom brass bumper caps (gy = 3..6)
      g.box(bx0, 3, bz0, bx1, 6, bz1, pal.brassMid, 'brass');
      // Seam-level brass corner brackets (gy = 24..28)
      g.box(bx0, 24, bz0, bx1, 28, bz1, pal.brassBright, 'brass');

      // Arched brass end-trim bands framing the left and right domed lid edges
      const ex = sx < 0 ? CX - BODY_HX - 1 : CX + BODY_HX + 1;
      for (let dz = -BODY_HZ; dz <= BODY_HZ; dz += 1) {
        const topY = lidSurfaceY(dz);
        g.set(ex, topY, CZ + dz, pal.brassMid(ex, topY, CZ + dz), 'brass');
        g.set(ex, topY - 1, CZ + dz, pal.brassDark(ex, topY - 1, CZ + dz), 'brass');
      }
    }
  }
}

/**
 * Wraps twin buckled saddle-leather straps around the trunk body and domed lid,
 * and adds the heavy forged iron central lockplate, rear hinges, and side bail handles.
 */
function buildStrapsLockplateAndHandles(g, pal, isLod1) {
  const strapCenters = [CX - 16, CX + 16];

  // 1. Twin saddle-leather straps wrapping front, domed top, and back
  for (const sx of strapCenters) {
    // Front & back vertical leather belt runs (gy = 3..SEAM_Y)
    g.box(sx - 1, 3, CZ + BODY_HZ + 1, sx + 1, SEAM_Y + 1, CZ + BODY_HZ + 2, pal.saddleLeather, 'fur');
    g.box(sx - 1, 3, CZ - BODY_HZ - 2, sx + 1, SEAM_Y + 1, CZ - BODY_HZ - 1, pal.saddleLeather, 'fur');

    // Arched strap wrapping cleanly over the domed lid (2 voxels proud)
    for (let dz = -BODY_HZ; dz <= BODY_HZ; dz += 1) {
      const sy = lidSurfaceY(dz) + 1;
      const z = CZ + dz;
      g.box(sx - 1, sy, z, sx + 1, sy + 1, z, pal.saddleLeather, 'fur');
      // Subtle stitched strap edge highlight in LOD0
      if (!isLod1 && dz % 3 === 0) {
        g.set(sx - 1, sy + 1, z, pal.saddleLight(sx - 1, sy + 1, z), 'fur');
        g.set(sx + 1, sy + 1, z, pal.saddleLight(sx + 1, sy + 1, z), 'fur');
      }
    }

    // Heavy brass roller buckle on the front face of each strap (gy = 19..24)
    g.box(sx - 2, 19, CZ + BODY_HZ + 2, sx + 2, 24, CZ + BODY_HZ + 2, pal.brassBright, 'brass');
    g.box(sx - 1, 20, CZ + BODY_HZ + 2, sx + 1, 23, CZ + BODY_HZ + 2, pal.saddleDark, 'fur');
    // Brass buckle tongue pin
    g.box(sx, 21, CZ + BODY_HZ + 2, sx, 22, CZ + BODY_HZ + 3, pal.brassBright, 'brass');
  }

  // 2. Heavy forged iron central lockplate & hasp on the front face (gy = 20..30)
  g.box(CX - 4, 21, CZ + BODY_HZ + 1, CX + 4, 29, CZ + BODY_HZ + 2, pal.ironBody, 'forged_metal');
  g.box(CX - 3, 20, CZ + BODY_HZ + 1, CX + 3, 20, CZ + BODY_HZ + 2, pal.ironDark, 'forged_metal');
  // Hinged vertical iron hasp bar & lock staple
  g.box(CX - 1, 23, CZ + BODY_HZ + 2, CX + 1, 29, CZ + BODY_HZ + 3, pal.ironHighlight, 'forged_metal');
  // Brass keyhole escutcheon centered on the lockplate
  g.box(CX, 22, CZ + BODY_HZ + 2, CX, 24, CZ + BODY_HZ + 2, pal.brassBright, 'brass');

  // 3. Twin forged iron rear lid hinges on the back face
  for (const hx of [CX - 22, CX + 22]) {
    g.box(hx - 2, 23, CZ - BODY_HZ - 1, hx + 2, 29, CZ - BODY_HZ - 1, pal.ironBody, 'forged_metal');
    g.box(hx - 2, 26, CZ - BODY_HZ - 2, hx + 2, 26, CZ - BODY_HZ - 2, pal.ironHighlight, 'forged_metal');
  }

  // 4. Heavy forged iron side carrying bail handles on left and right ends
  for (const side of [-1, 1]) {
    const hx = CX + side * (BODY_HX + 1);
    const hOut = CX + side * (BODY_HX + 3);
    // Mounting plate
    g.box(hx, 15, CZ - 5, hx, 19, CZ + 5, pal.ironDark, 'forged_metal');
    // Forged iron handle loop
    strand(
      g,
      [
        [hx, 18, CZ - 4],
        [hOut, 15, CZ - 3],
        [hOut, 15, CZ + 3],
        [hx, 18, CZ + 4],
      ],
      pal.ironHighlight,
      0.55,
      'forged_metal'
    );
  }
}

/**
 * Sticks faded parchment waystation shipping labels and crimson wax stamps
 * onto the front-facing slope of the domed lid, and hangs a hemp-tied
 * parchment claim tag from the front-right strap/handle ring.
 */
function buildShippingLabelsAndClaimTag(g, pal, isLod1) {
  // 1. Main faded cream waystation shipping manifest label on lid front-left slope
  for (let dz = 2; dz <= 9; dz += 1) {
    const sy = lidSurfaceY(dz) + 1;
    const z = CZ + dz;
    for (let x = CX - 11; x <= CX + 2; x += 1) {
      const isBorder = dz === 2 || dz === 9 || x === CX - 11 || x === CX + 2;
      const isInkLine = !isLod1 && (dz === 4 || dz === 6 || dz === 7) && x >= CX - 9 && x <= CX && (x + dz) % 2 === 0;
      let col = pal.parchmentLight(x, sy, z);
      let mat = 'silk';
      if (isBorder) {
        col = pal.labelRedBorder(x, sy, z);
        mat = 'fabric';
      } else if (isInkLine) {
        col = pal.inkDark(x, sy, z);
        mat = 'fabric';
      }
      g.set(x, sy, z, col, mat);
    }
  }
  // Crimson wax stamp seal pressed onto the lower-right corner of the manifest
  const sealZ = CZ + 8;
  const sealY = lidSurfaceY(8) + 1;
  g.ellipsoid(CX, sealY + 0.3, sealZ, 1.4, 0.7, 1.4, pal.waxCrimson, 'glaze');

  // 2. Faded blue-grey transit customs label on lid right slope
  for (let dz = 3; dz <= 8; dz += 1) {
    const sy = lidSurfaceY(dz) + 1;
    const z = CZ + dz;
    for (let x = CX + 6; x <= CX + 12; x += 1) {
      const isInk = !isLod1 && dz === 5 && x >= CX + 7 && x <= CX + 11;
      g.set(x, sy, z, isInk ? pal.inkDark(x, sy, z) : pal.labelBlue(x, sy, z), isInk ? 'fabric' : 'silk');
    }
  }

  // 3. Vintage ochre-gold waystation carriage sticker on lid back-left crown
  for (let dz = -8; dz <= -3; dz += 1) {
    const sy = lidSurfaceY(dz) + 1;
    const z = CZ + dz;
    for (let x = CX - 10; x <= CX - 2; x += 1) {
      if (Math.hypot((x - (CX - 6)) / 4.2, (dz + 5.5) / 2.8) > 1.0) continue;
      const isRim = Math.hypot((x - (CX - 6)) / 4.2, (dz + 5.5) / 2.8) > 0.78;
      g.set(x, sy, z, isRim ? pal.labelOchreDark(x, sy, z) : pal.labelOchre(x, sy, z), 'fabric');
    }
  }

  // 4. Dangling hemp-tied parchment claim tag at the front-right strap/handle ring
  // Matches atomicSpec clue port at [0.18, 0.32, 0.22] -> (CX + 15, gy ~ 26, CZ + 18)
  const tagX = CX + 15;
  const tagZ = CZ + BODY_HZ + 3;
  // Iron D-ring mounted at front-right handle/strap junction (gy = 26)
  g.box(tagX - 1, 26, tagZ - 1, tagX + 1, 27, tagZ, pal.ironHighlight, 'forged_metal');

  // Twisted hemp string hanging down from the D-ring to the parchment tag
  strand(
    g,
    [
      [tagX, 26, tagZ],
      [tagX, 24, tagZ + 1],
      [tagX, 22, tagZ + 1],
    ],
    pal.hempTwine,
    0,
    'fabric'
  );

  // Hanging clipped-corner aged parchment claim tag (gy = 15..22, z = tagZ + 1)
  for (let y = 15; y <= 22; y += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      // Clipped upper shoulders like a classic luggage shipping tag
      if (y === 22 && Math.abs(dx) === 2) continue;
      const x = tagX + dx;
      const z = tagZ + 1;
      const isEyelet = y === 21 && dx === 0;
      const isInk = !isLod1 && (y === 19 || y === 17) && Math.abs(dx) <= 1;
      let col = pal.parchmentLight(x, y, z);
      let mat = 'silk';
      if (isEyelet) {
        col = pal.brassMid(x, y, z);
        mat = 'brass';
      } else if (y === 15 || Math.abs(dx) === 2) {
        col = pal.parchmentAged(x, y, z);
        mat = 'fabric';
      } else if (isInk) {
        col = pal.inkDark(x, y, z);
        mat = 'fabric';
      }
      g.set(x, y, z, col, mat);
    }
  }
  // Tiny crimson wax stamp dot on the lower corner of the dangling claim tag
  g.set(tagX + 1, 16, tagZ + 1, pal.waxCrimson(tagX + 1, 16, tagZ + 1), 'glaze');
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    oakSkid: paint('timber', 0x6b4728),
    oakSkidDark: paint('timber', 0x4d311a),

    oxbloodMid: paint('plaster', 0x6b2220),
    oxbloodDark: paint('plaster', 0x4a1615),
    oxbloodScuff: paint('plaster', 0x8f3f34),

    ashWood: paint('timber', 0xc7a372),
    ashWoodDark: paint('timber', 0xa37f50),

    saddleLeather: paint('fur', 0x7d4522),
    saddleDark: paint('fur', 0x542c13),
    saddleLight: paint('fur', 0x9e5c30),

    brassMid: paint('metal', 0xc99636),
    brassBright: paint('metal', 0xebd072),
    brassDark: paint('metal', 0x8f661d),

    ironBody: paint('metal', 0x2c2f34),
    ironDark: paint('metal', 0x1d2024),
    ironHighlight: paint('metal', 0x545961),

    parchmentLight: paint('silk', 0xede0c2),
    parchmentAged: paint('silk', 0xd1bf99),
    labelRedBorder: paint('silk', 0x9e322a),
    labelBlue: paint('silk', 0x9eb8c9),
    labelOchre: paint('silk', 0xd6a854),
    labelOchreDark: paint('silk', 0x9e7128),
    waxCrimson: paint('glaze', 0xad221e),
    inkDark: paint('silk', 0x2b2420),
    hempTwine: paint('silk', 0xb89c6c),
  };

  // 1. Flat grounded oak-and-iron skids, oxblood leather body & domed steamer lid
  buildTrunkBodyAndLid(g, pal);

  // 2. Horizontal ash wood slats, brass corner bumpers & tiny brass nails
  buildAshSlatsAndBrassBumpers(g, pal, isLod1);

  // 3. Twin buckled saddle-leather straps, heavy iron lockplate, hinges & handles
  buildStrapsLockplateAndHandles(g, pal, isLod1);

  // 4. Faded waystation shipping labels, wax stamps & dangling hemp-tied claim tag
  buildShippingLabelsAndClaimTag(g, pal, isLod1);

  const handle = finish(id, g, ctx, {
    spec,
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.groundOffsetY = 0;
  handle.kineticParts = [];
  return handle;
}
