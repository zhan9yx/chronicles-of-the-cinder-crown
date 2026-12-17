/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/cul_p2_locked_empty_bank_casket.js
 * Locked Empty Bank Casket: heavy dark-walnut strongbox grounded on forged-iron corner feet
 * at gy = 0, armored in riveted blackened-iron corner straps and cross-bands, topped with an
 * embossed guild-bank brass crest plate on the domed lid; front iron hasp secured by a
 * weathered bronze padlock with keyhole scratch marks, a cracked crimson wax ribbon seal
 * across the lid seam, and twin forged-iron side drop-ring handles.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../../core/authoring/PortDeclarations.js';

export const entryId = 'c11_sty_locked_empty_bank_casket';

export const spec = Object.freeze({
  id: entryId,
  name: '上锁的空钱庄铁匣',
  category: 'furnishing',
  subCategory: 'story_coffer',
  voxelSizeMeters: 0.006,
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'locked_casket',
  storageProfile: Object.freeze({ kind: 'lockbox', slots: 4 }),
  articulationMetadata: Object.freeze({ lidHinge: 'rear_top_edge', state: 'locked_closed' }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_bank_casket_front',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.48 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.14, z: 0.14 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.56 }) }),
    }),
  ]),
});

export const atomicSpec = hostSpec(
  {
    id: 'casket_vault',
    kind: 'storage',
    socket: 'sock_bank_casket_front',
    at: [0, 0.12, 0],
    slots: 4,
    accepts: ['coin_pouch', 'wax_seal', 'curio', 'book', 'small_prop'],
  },
  {
    id: 'casket_clue',
    kind: 'clue',
    socket: 'sock_bank_casket_front',
    at: [0, 0.16, 0.108],
  }
);

const VS = 0.006;

function hash01(x, y, z, seed = 79) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 1274126177) ^ (seed * 2654435761)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function domeTopY(z) {
  const dz = (z - 22.5) / 14.8;
  const arc = Math.sqrt(Math.max(0, 1 - dz * dz));
  return 22 + Math.round(arc * 10);
}

function buildStrongboxBody(g, isLod1) {
  const walnut = paint('timber', 0x472b1a);
  const darkWalnut = paint('timber', 0x321d11);
  const iron = paint('metal', 0x2c2f38);
  const gunmetal = paint('metal', 0x404450);
  const rivetSteel = 0x5f6676;

  // Four strictly flat grounded forged-iron corner feet at gy = 0..2 (bufMinY = 0)
  const feet = [
    [7, 14, 7, 13],
    [51, 58, 7, 13],
    [7, 14, 32, 38],
    [51, 58, 32, 38],
  ];
  for (const [x0, x1, z0, z1] of feet) {
    g.box(x0, 0, z0, x1, 2, z1, iron, 'hammered_iron');
  }
  // Underside forged-iron cross-rails at gy = 2
  g.box(15, 2, 9, 50, 2, 11, iron, 'hammered_iron');
  g.box(15, 2, 34, 50, 2, 36, iron, 'hammered_iron');

  // Lower dark-walnut strongbox body (x = 8..57, y = 2..20, z = 8..37)
  g.box(8, 2, 8, 57, 20, 37, walnut, 1);
  // Horizontal plank seam grooves
  for (const sy of [8, 14]) {
    g.box(8, sy, 8, 57, sy, 8, darkWalnut, 1);
    g.box(8, sy, 37, 57, sy, 37, darkWalnut, 1);
    g.box(8, sy, 8, 8, sy, 37, darkWalnut, 1);
    g.box(57, sy, 8, 57, sy, 37, darkWalnut, 1);
  }

  // Recessed iron lid seam rabbet at y = 21
  g.box(8, 21, 8, 57, 21, 37, iron, 'hammered_iron');

  // Domed dark-walnut lid (x = 8..57, z = 8..37, y = 22..32)
  for (let z = 8; z <= 37; z += 1) {
    const topY = domeTopY(z);
    for (let y = 22; y <= topY; y += 1) {
      const col = z % 5 === 0 ? darkWalnut : walnut;
      g.box(8, y, z, 57, y, z, col, 1);
    }
  }

  // Armored perimeter blackened-iron base skirt (y = 2..4) and lid-seam collar bands (y = 18..20, 22..23)
  const bandsY = [
    [2, 4],
    [18, 20],
    [22, 23],
  ];
  for (const [y0, y1] of bandsY) {
    g.box(7, y0, 7, 58, y1, 8, iron, 'hammered_iron');
    g.box(7, y0, 37, 58, y1, 38, iron, 'hammered_iron');
    g.box(7, y0, 7, 8, y1, 38, iron, 'hammered_iron');
    g.box(57, y0, 7, 58, y1, 38, iron, 'hammered_iron');
  }

  // Reinforced vertical corner iron straps on lower box (y = 2..20)
  const cornerStraps = [
    [7, 11, 7, 11],
    [54, 58, 7, 11],
    [7, 11, 34, 38],
    [54, 58, 34, 38],
  ];
  for (const [x0, x1, z0, z1] of cornerStraps) {
    g.box(x0, 2, z0, x1, 20, z1, gunmetal, 'hammered_iron');
  }

  // Curved end iron armor arches & three cross-bands wrapping over the domed lid and front/back
  const crossBands = [
    [7, 10],
    [18, 20],
    [31, 34],
    [45, 47],
    [55, 58],
  ];
  for (const [x0, x1] of crossBands) {
    // Front & back vertical continuations
    g.box(x0, 2, 7, x1, 22, 7, gunmetal, 'hammered_iron');
    g.box(x0, 2, 38, x1, 22, 38, gunmetal, 'hammered_iron');
    // Over-the-dome arch
    for (let z = 7; z <= 38; z += 1) {
      const topY = domeTopY(Math.max(8, Math.min(37, z)));
      g.box(x0, topY, z, x1, topY + 1, z, gunmetal, 'hammered_iron');
    }
  }

  // Heavy rear forged-iron barrel hinges along rear top edge (z = 6..7, y = 20..23)
  for (const [hx0, hx1] of [[17, 21], [44, 48]]) {
    g.box(hx0, 20, 6, hx1, 23, 7, gunmetal, 'hammered_iron');
    g.box(hx0 - 1, 21, 6, hx1 + 1, 21, 6, rivetSteel, 'hammered_iron');
  }

  // Rivet studs along iron bands and corner straps (LOD0 only)
  if (!isLod1) {
    for (let x = 9; x <= 56; x += 4) {
      g.set(x, 3, 39, rivetSteel, 'hammered_iron');
      g.set(x, 19, 39, rivetSteel, 'hammered_iron');
      g.set(x, 23, 39, rivetSteel, 'hammered_iron');
      g.set(x, 3, 6, rivetSteel, 'hammered_iron');
      g.set(x, 19, 6, rivetSteel, 'hammered_iron');
    }
    for (let z = 10; z <= 35; z += 4) {
      const topY = domeTopY(z);
      g.set(19, topY + 2, z, rivetSteel, 'hammered_iron');
      g.set(46, topY + 2, z, rivetSteel, 'hammered_iron');
      g.set(6, 3, z, rivetSteel, 'hammered_iron');
      g.set(59, 3, z, rivetSteel, 'hammered_iron');
      g.set(6, 19, z, rivetSteel, 'hammered_iron');
      g.set(59, 19, z, rivetSteel, 'hammered_iron');
    }
    for (let y = 6; y <= 17; y += 3) {
      g.set(9, y, 39, rivetSteel, 'hammered_iron');
      g.set(56, y, 39, rivetSteel, 'hammered_iron');
      g.set(9, y, 6, rivetSteel, 'hammered_iron');
      g.set(56, y, 6, rivetSteel, 'hammered_iron');
    }
  }
}

function buildBrassGuildCrest(g, isLod1) {
  const brass = paint('metal', 0xcf9f44);
  const brightBrass = 0xebc872;
  const darkBronze = 0x6e4e1e;

  // Embossed guild-bank brass crest plaque mounted on crown of domed lid (x = 26..39, z = 18..27)
  for (let z = 18; z <= 27; z += 1) {
    const baseY = domeTopY(z) + 1;
    const halfW = z === 18 || z === 27 ? 4.5 : z === 19 || z === 26 ? 6.0 : 6.8;
    for (let x = Math.round(32.5 - halfW); x <= Math.round(32.5 + halfW); x += 1) {
      const isBorder = z === 18 || z === 27 || Math.abs(x - 32.5) >= halfW - 1.0;
      const isEmblem =
        Math.abs(x - 32.5) <= 1.0 ||
        (z === 22 && Math.abs(x - 32.5) <= 4.2) ||
        (Math.abs(x - 32.5) >= 3.2 && Math.abs(x - 32.5) <= 4.2 && z >= 22 && z <= 25);
      const col = isBorder ? brightBrass : isEmblem ? brightBrass : brass(x, baseY, z);
      g.set(x, baseY, z, col, 'hammered_iron');
      if (isBorder || (isEmblem && !isLod1)) {
        g.set(x, baseY + 1, z, isEmblem ? 0xf5dc8e : darkBronze, 'hammered_iron');
      }
    }
  }
}

function buildLockAndWaxSeal(g, isLod1) {
  const gunmetal = paint('metal', 0x404450);
  const iron = paint('metal', 0x2c2f38);
  const bronze = paint('metal', 0x8c703e);
  const verdigris = 0x527864;
  const brass = 0xd4a446;

  // Heavy front iron lockplate & hasp (x = 29..36, y = 10..24, z = 38..40)
  g.box(29, 10, 38, 36, 17, 39, gunmetal, 'hammered_iron');
  // Brass keyhole escutcheon & dark keyhole slot
  g.box(31, 12, 39, 34, 15, 39, brass, 'hammered_iron');
  g.set(32, 14, 39, 0x1b1d22, 'hammered_iron');
  g.set(33, 14, 39, 0x1b1d22, 'hammered_iron');
  g.set(32, 13, 39, 0x1b1d22, 'hammered_iron');

  // Subtle metallic scratch marks around the keyhole (story clue, LOD0 only)
  if (!isLod1) {
    g.set(30, 15, 39, 0x8b92a1, 'hammered_iron');
    g.set(31, 16, 39, 0x7b8291, 'hammered_iron');
    g.set(35, 13, 39, 0x8b92a1, 'hammered_iron');
    g.set(34, 11, 39, 0x7b8291, 'hammered_iron');
    g.set(30, 12, 39, 0x7b8291, 'hammered_iron');
  }

  // Hinged iron hasp strap descending from lid down over staple
  g.box(31, 16, 39, 34, 24, 40, iron, 'hammered_iron');
  // Forged iron staple loop protruding at z = 40..41
  g.box(32, 15, 40, 33, 17, 41, gunmetal, 'hammered_iron');

  // Weathered bronze padlock hanging from the staple (x = 30..35, y = 7..16, z = 40..42)
  // Oxidized shackle arch
  strand(
    g,
    [
      [31, 13, 41],
      [31, 16, 41],
      [32, 17, 41],
      [33, 17, 41],
      [34, 16, 41],
      [34, 13, 41],
    ],
    gunmetal,
    0,
    'hammered_iron'
  );
  // Shield-shaped weathered bronze padlock body with verdigris patina
  for (let y = 7; y <= 13; y += 1) {
    const halfW = y === 7 ? 1.5 : y === 8 ? 2.2 : 2.8;
    for (let x = Math.round(32.5 - halfW); x <= Math.round(32.5 + halfW); x += 1) {
      for (let z = 40; z <= 42; z += 1) {
        const h = hash01(x, y, z, 113);
        const col = h > 0.78 ? verdigris : h < 0.22 ? 0x6e552c : bronze(x, y, z);
        g.set(x, y, z, col, 'hammered_iron');
      }
    }
  }
  // Padlock brass keyhole plate on front face (z = 42)
  g.set(32, 10, 42, brass, 'hammered_iron');
  g.set(33, 10, 42, brass, 'hammered_iron');
  g.set(32, 9, 42, 0x1e1a16, 'hammered_iron');

  // Cracked crimson wax ribbon seal across the front lid seam (story clue at x = 23..28, y = 15..26, z = 38..40)
  // Crimson woven ribbon running vertically across the lid seam
  for (let y = 15; y <= 26; y += 1) {
    const col = y % 2 === 0 ? 0x8c1c25 : 0xa62530;
    g.set(25, y, 38, col, 1);
    g.set(26, y, 38, col, 1);
    if (y >= 17 && y <= 25) {
      g.set(25, y, 39, col, 1);
      g.set(26, y, 39, col, 1);
    }
  }

  // Glossy cracked crimson wax medallion centered on lid seam (cx = 25.5, cy = 21, z = 39..40)
  for (let dy = -3; dy <= 3; dy += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r > 3.2) continue;
      const wx = Math.round(25.5 + dx);
      const wy = 21 + dy;
      // Diagonal fracture crack splitting the seal cleanly across the seam
      const onCrack = Math.abs(dy - Math.round(dx * 0.45)) === 0;
      if (onCrack) {
        g.set(wx, wy, 39, 0x2b1013, 'glazed_ceramic');
        continue;
      }
      const isRim = r >= 2.2;
      const col = isRim ? 0xb8222a : (dx + dy) % 2 === 0 ? 0x9c1a20 : 0x7d1318;
      g.set(wx, wy, 39, col, 'glazed_ceramic');
      if (r <= 2.6) {
        g.set(wx, wy, 40, isRim ? 0xc92c34 : col, 'glazed_ceramic');
      }
    }
  }
}

function buildSideDropHandles(g) {
  const iron = paint('metal', 0x2c2f38);
  const gunmetal = paint('metal', 0x404450);

  // Twin forged-iron side drop-ring handles on -X and +X faces
  for (const side of [-1, 1]) {
    const plateX = side < 0 ? 7 : 58;
    const ringX = side < 0 ? 5 : 60;
    const outX = side < 0 ? 4 : 61;

    // Iron rosette mounting plate
    g.box(plateX, 13, 20, plateX, 16, 25, gunmetal, 'hammered_iron');
    g.box(ringX + (side < 0 ? 1 : -1), 14, 22, plateX, 15, 23, iron, 'hammered_iron');

    // Hanging forged-iron drop ring
    strand(
      g,
      [
        [ringX, 14.5, 21.5],
        [outX, 13.5, 19.5],
        [outX, 10.5, 19.5],
        [outX, 9.0, 22.5],
        [outX, 10.5, 25.5],
        [outX, 13.5, 25.5],
        [ringX, 14.5, 23.5],
      ],
      iron,
      0.8,
      'hammered_iron'
    );
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(66, 36, 46, VS);

  buildStrongboxBody(g, isLod1);
  buildBrassGuildCrest(g, isLod1);
  buildLockAndWaxSeal(g, isLod1);
  buildSideDropHandles(g);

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
