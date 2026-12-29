/**
 * @file src/content/packs/biomes/rare_encounter_clue_sites/cul_p2_triple_locked_iron_chest.js
 * Pack: pack_c9_rare_encounter_clue_sites
 * Triple-locked iron-banded clue chest: heavy weathered dark-oak body reinforced with
 * thick riveted forged-iron straps grounded on iron corner bracket feet at gy = 0,
 * gently arched lid with dense rivets, weathered scratches, and rust patina, three
 * distinct side-by-side heavy padlocks (burnished brass, cold forged iron, antique
 * patinated bronze) paired with wax seal impressions on the front, rear iron hinges,
 * and heavy side carrying rings.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../../core/authoring/PortDeclarations.js';

export const entryId = 'c9_clu_triple_locked_iron_chest';

export const spec = Object.freeze({
  id: entryId,
  name: '三锁铁箍线索箱',
  category: 'furnishing',
  subCategory: 'clue_chest',
  voxelSizeMeters: 0.012,
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'clue_iron_chest',
  storageProfile: Object.freeze({ kind: 'iron_chest', slots: 6 }),
  articulationMetadata: Object.freeze({
    lidHinge: 'rear_top_iron_straps',
    padlocks: Object.freeze([
      'left_brass_padlock',
      'center_cold_iron_padlock',
      'right_antique_bronze_padlock',
    ]),
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_triple_locked_chest_front',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.72 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.34, z: 0.25 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.80 }) }),
    }),
  ]),
});

const rawHostSpec = hostSpec(
  Object.freeze({
    id: 'iron_chest_storage',
    kind: 'storage',
    socket: 'sock_triple_locked_chest_front',
    at: Object.freeze([0, 0.26, 0]),
    slots: 6,
    accepts: Object.freeze(['curio', 'book', 'coin_pouch', 'small_prop']),
  }),
  Object.freeze({
    id: 'triple_lock_clue',
    kind: 'clue',
    socket: 'sock_triple_locked_chest_front',
    at: Object.freeze([0, 0.30, 0.22]),
  })
);

export const atomicSpec = Object.freeze({
  version: rawHostSpec.version,
  ports: Object.freeze(rawHostSpec.ports),
});

const VS = 0.012;
const GRID_W = 72;
const GRID_H = 48;
const GRID_D = 46;
const CX = 36;
const CZ = 23;

function hash2D(x, z, seed) {
  let h = ((x * 374761393) ^ (z * 668265263) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Builds four heavy forged-iron corner bracket feet grounded flat at gy = 0..3
 * and the lower dark-oak plinth frame.
 */
function buildIronCornerFeet(g, pal) {
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const fx0 = sx < 0 ? CX - 29 : CX + 22;
      const fx1 = sx < 0 ? CX - 22 : CX + 29;
      const fz0 = sz < 0 ? CZ - 17 : CZ + 11;
      const fz1 = sz < 0 ? CZ - 11 : CZ + 17;

      // Grounded iron shoe pad at gy = 0..1 with subtle bottom rust patina
      for (let y = 0; y <= 3; y += 1) {
        for (let z = fz0; z <= fz1; z += 1) {
          for (let x = fx0; x <= fx1; x += 1) {
            const h = hash2D(x, z, 13 + y);
            const cFn = y <= 1 && h > 0.62 ? pal.ironRust : y === 3 ? pal.ironMid : pal.ironDark;
            g.set(x, y, z, cFn(x, y, z), 'metal');
          }
        }
      }
    }
  }

  // Recessed weathered dark-oak lower plinth apron (gy = 2..3)
  g.box(CX - 26, 2, CZ - 15, CX + 26, 3, CZ + 15, pal.oakDeep, 'timber');
}

/**
 * Builds the heavy weathered dark-oak chest body (gy = 4..26), five thick riveted
 * forged-iron vertical bands, horizontal iron edge straps, and twin heavy side
 * forged-iron carrying rings.
 */
function buildIronBandedBody(g, pal, isLod1) {
  const halfX = 29;
  const halfZ = 17;
  const strapCenters = [-28, -14, 0, 14, 28];

  function isStrapX(dx) {
    for (const sc of strapCenters) {
      if (Math.abs(dx - sc) <= 1) return true;
    }
    return false;
  }

  for (let y = 4; y <= 26; y += 1) {
    for (let dz = -halfZ; dz <= halfZ; dz += 1) {
      for (let dx = -halfX; dx <= halfX; dx += 1) {
        const x = CX + dx;
        const z = CZ + dz;

        const onShell =
          Math.abs(dx) >= halfX - 1 ||
          Math.abs(dz) >= halfZ - 1 ||
          y === 4 ||
          y === 26;

        if (!onShell) {
          // Solid interior prevents hidden internal faces during greedy meshing
          g.set(x, y, z, 0x2b1e15, 'timber');
          continue;
        }

        const isOuter = Math.abs(dx) === halfX || Math.abs(dz) === halfZ;
        const isHorizBand = y <= 6 || y >= 24;
        const isVertBand = isStrapX(dx) && Math.abs(dz) === halfZ;
        const isEndFrame = Math.abs(dx) === halfX && (Math.abs(dz) >= halfZ - 2 || isHorizBand);
        const h = hash2D(x * 3 + y, z * 5 - y, 27);

        if (isOuter && (isHorizBand || isVertBand || isEndFrame)) {
          let ironFn = pal.ironDark;
          if (h > 0.84) {
            ironFn = pal.ironRust;
          } else if (h > 0.65) {
            ironFn = pal.ironMid;
          } else if (!isLod1 && h < 0.08) {
            ironFn = pal.ironScratch;
          }
          g.set(x, y, z, ironFn(x, y, z), 'metal');
        } else {
          // Heavy weathered dark-oak horizontal planks with grain & faint scratches
          const isSeam = y % 5 === 0;
          const plankIdx = Math.floor(y / 5);
          let oakFn = plankIdx % 2 === 0 ? pal.oakMid : pal.oakDark;
          if (isSeam) {
            oakFn = pal.oakDeep;
          } else if (!isLod1 && h > 0.91) {
            oakFn = pal.oakScratch;
          } else if (h > 0.72) {
            oakFn = pal.oakWeathered;
          }
          g.set(x, y, z, oakFn(x, y, z), 'timber');
        }
      }
    }
  }

  // Dense raised forged-iron rivets along front, back, and side bands (LOD0 only)
  if (!isLod1) {
    for (const sc of strapCenters) {
      for (const ry of [5, 11, 17, 25]) {
        g.set(CX + sc, ry, CZ + halfZ + 1, pal.ironHighlight(CX + sc, ry, CZ + halfZ + 1), 'metal');
        g.set(CX + sc, ry, CZ - halfZ - 1, pal.ironHighlight(CX + sc, ry, CZ - halfZ - 1), 'metal');
      }
    }
    for (const sx of [-1, 1]) {
      const ex = CX + sx * (halfX + 1);
      for (const rdz of [-15, -7, 0, 7, 15]) {
        g.set(ex, 5, CZ + rdz, pal.ironHighlight(ex, 5, CZ + rdz), 'metal');
        g.set(ex, 25, CZ + rdz, pal.ironHighlight(ex, 25, CZ + rdz), 'metal');
      }
    }
  }

  // Heavy forged-iron side carrying rings on -X and +X ends (gy = 11..21)
  for (const sx of [-1, 1]) {
    const wallX = CX + sx * (halfX + 1);
    g.box(wallX, 17, CZ - 3, wallX, 21, CZ + 3, pal.ironMid, 'metal');
    g.box(wallX + sx, 18, CZ - 1, wallX + sx, 20, CZ + 1, pal.ironHighlight, 'metal');

    const ringPts = [];
    for (let i = 0; i <= 16; i += 1) {
      const ang = (i / 16) * Math.PI * 2;
      ringPts.push([
        wallX + sx * 1.4,
        14.8 + Math.sin(ang) * 4.0,
        CZ + Math.cos(ang) * 4.4,
      ]);
    }
    strand(g, ringPts, pal.ironDark, 0.75, 'metal');
  }
}

/**
 * Builds the gently arched vaulted chest lid (gy = 27..42) with five riveted
 * forged-iron arched bands, rear strap hinges, dense rivets, and weathered
 * scratch and rust tonal variation.
 */
function buildArchedLid(g, pal, isLod1) {
  const halfX = 29;
  const halfZ = 17;
  const strapCenters = [-28, -14, 0, 14, 28];

  function isStrapX(dx) {
    for (const sc of strapCenters) {
      if (Math.abs(dx - sc) <= 1) return true;
    }
    return false;
  }

  for (let y = 27; y <= 42; y += 1) {
    const dy = y - 27;
    // Gently arched crown (lower vault profile than a round pirate trunk)
    const archRatio = dy / 15.5;
    if (archRatio > 1.0) continue;
    const zSpan = Math.sqrt(Math.max(0, 1 - archRatio * archRatio)) * halfZ;
    const zCeil = Math.ceil(zSpan);

    for (let dx = -halfX; dx <= halfX; dx += 1) {
      const strap = isStrapX(dx);
      for (let dz = -zCeil; dz <= zCeil; dz += 1) {
        if (Math.abs(dz) > zSpan + 0.35) continue;

        const x = CX + dx;
        const z = CZ + dz;
        const onOuter =
          Math.abs(dx) >= halfX - 1 ||
          Math.abs(dz) >= zSpan - 1.1 ||
          y >= 41 ||
          y === 27;

        if (!onOuter) {
          g.set(x, y, z, 0x2b1e15, 'timber');
          continue;
        }

        const h = hash2D(x * 5 + y, z * 3 - y, 43);
        const isLidLip = y === 27;

        if (isLidLip || strap) {
          let ironFn = pal.ironDark;
          if (h > 0.80) {
            ironFn = pal.ironRust;
          } else if (h > 0.58) {
            ironFn = pal.ironMid;
          } else if (!isLod1 && h < 0.10) {
            ironFn = pal.ironScratch;
          }
          g.set(x, y, z, ironFn(x, y, z), 'metal');
        } else {
          // Arched weathered dark-oak lid slats with scratch lines
          const isSlatSeam = y % 3 === 0;
          let oakFn = isSlatSeam ? pal.oakDeep : pal.oakMid;
          if (!isLod1 && h > 0.89) {
            oakFn = pal.oakScratch;
          } else if (h > 0.68) {
            oakFn = pal.oakWeathered;
          }
          g.set(x, y, z, oakFn(x, y, z), 'timber');
        }
      }
    }
  }

  // Dense raised rivets studding the five arched iron lid bands (LOD0 only)
  if (!isLod1) {
    for (const sc of strapCenters) {
      for (let i = 1; i <= 7; i += 1) {
        const ang = (i / 8) * Math.PI;
        const rz = Math.round(CZ + Math.cos(ang) * (halfZ + 0.6));
        const ry = Math.round(27 + Math.sin(ang) * 15.8);
        if (ry < GRID_H - 1 && rz >= 1 && rz < GRID_D - 1) {
          g.set(CX + sc, ry, rz, pal.ironHighlight(CX + sc, ry, rz), 'metal');
        }
      }
    }
  }

  // Three heavy rear forged-iron barrel hinges at dx = -14, 0, +14 along dz = -18
  for (const hdx of [-14, 0, 14]) {
    g.box(CX + hdx - 2, 22, CZ - halfZ - 1, CX + hdx + 2, 31, CZ - halfZ - 1, pal.ironDark, 'metal');
    g.box(CX + hdx - 3, 26, CZ - halfZ - 2, CX + hdx + 3, 27, CZ - halfZ - 1, pal.ironMid, 'metal');
  }
}

/**
 * Sculpts one heavy front lock hasp, distinct-metal padlock (brass, cold iron,
 * or antique bronze), and an accompanying glossy wax seal impression.
 */
function stampLockAndWaxSeal(g, pal, lockDx, metalMain, metalBright, metalAccent, waxMain, waxBright, isCenter, isLod1) {
  const lx = CX + lockDx;
  const frontZ = CZ + 18;
  const bodyTop = isCenter ? 24 : 23;
  const bodyBot = isCenter ? 15 : 16;
  const halfW = isCenter ? 3 : 2;

  // 1. Hinged metal hasp strap descending from the lid across the seam (gy = 24..31)
  g.box(lx - 1, 24, frontZ, lx + 1, 30, frontZ, metalMain, 'metal');
  g.set(lx, 29, frontZ + 1, metalBright(lx, 29, frontZ + 1), 'metal');

  // 2. Arched heavy metal padlock shackle loop (gy = bodyTop..bodyTop+4)
  strand(
    g,
    [
      [lx - 2, bodyTop, frontZ + 1],
      [lx - 2, bodyTop + 3, frontZ + 1],
      [lx, bodyTop + 4, frontZ + 1],
      [lx + 2, bodyTop + 3, frontZ + 1],
      [lx + 2, bodyTop, frontZ + 1],
    ],
    metalBright,
    0,
    'metal'
  );

  // 3. Heavy shielded metal padlock body (gy = bodyBot..bodyTop)
  for (let y = bodyBot; y <= bodyTop; y += 1) {
    const rowHalfW = y === bodyBot ? Math.max(1, halfW - 1) : halfW;
    for (let dx = -rowHalfW; dx <= rowHalfW; dx += 1) {
      const isEdge = Math.abs(dx) === rowHalfW || y === bodyTop || y === bodyBot;
      const cFn =
        isEdge
          ? metalBright
          : !isLod1 && ((dx + y) & 3) === 0
            ? metalAccent
            : metalMain;
      g.set(lx + dx, y, frontZ + 1, cFn(lx + dx, y, frontZ + 1), 'metal');
      if (Math.abs(dx) <= rowHalfW - 1 && y > bodyBot && y < bodyTop) {
        g.set(lx + dx, y, frontZ + 2, metalMain(lx + dx, y, frontZ + 2), 'metal');
      }
    }
  }

  // Dark recessed keyhole slot on the padlock face
  const keyY = Math.round((bodyBot + bodyTop) * 0.5);
  g.set(lx, keyY, frontZ + 2, pal.keyholeShadow(lx, keyY, frontZ + 2), 'ashlar');
  g.set(lx, keyY - 1, frontZ + 2, pal.keyholeShadow(lx, keyY - 1, frontZ + 2), 'ashlar');

  // 4. Glossy embossed wax seal impression pressed beside the hasp (gy = 21..25)
  const sealX = lx + (lockDx > 0 ? -5 : 5);
  const sealY = 22;
  for (let dy = -2; dy <= 2; dy += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r > 2.2) continue;
      const isCrest = Math.abs(dx) <= 1 && Math.abs(dy) <= 1 && (dx === 0 || dy === 0);
      const wFn = isCrest ? waxBright : waxMain;
      g.set(sealX + dx, sealY + dy, frontZ, wFn(sealX + dx, sealY + dy, frontZ), 'glaze');
    }
  }
  // Tiny wax drip bead beneath the seal (LOD0 only)
  if (!isLod1) {
    g.set(sealX, sealY - 3, frontZ, waxMain(sealX, sealY - 3, frontZ), 'glaze');
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    // Weathered dark oak planks & surface scratches
    oakDeep: paint('timber', 0x241912),
    oakDark: paint('timber', 0x38281c),
    oakMid: paint('timber', 0x4d3727),
    oakWeathered: paint('timber', 0x614c3b),
    oakScratch: paint('timber', 0x7d654d),
    keyholeShadow: paint('ashlar', 0x121012),

    // Forged-iron banding, feet, hinges, rivets & rust/scratch patina
    ironDark: paint('metal', 0x282c33),
    ironMid: paint('metal', 0x414852),
    ironHighlight: paint('metal', 0x697280),
    ironScratch: paint('metal', 0x8d97a6),
    ironRust: paint('metal', 0x784426),

    // Lock 1 (Left): Burnished Brass + Crimson Wax Seal
    brassMid: paint('metal', 0xc99838),
    brassBright: paint('metal', 0xf0ce71),
    brassAntique: paint('metal', 0x996e20),
    waxCrimson: paint('glaze', 0x9e1c26),
    waxCrimsonBright: paint('glaze', 0xd63c46),

    // Lock 2 (Center): Cold Forged Steel-Iron + Indigo Wax Seal
    steelMid: paint('metal', 0x627285),
    steelBright: paint('metal', 0x95a8bd),
    steelDeep: paint('metal', 0x3a4654),
    waxIndigo: paint('glaze', 0x263c6b),
    waxIndigoBright: paint('glaze', 0x4869ad),

    // Lock 3 (Right): Antique Patinated Bronze + Amber-Ochre Wax Seal
    bronzeMid: paint('metal', 0x8c5e36),
    bronzeBright: paint('metal', 0xb8824d),
    bronzeVerdigris: paint('metal', 0x547d69),
    waxAmber: paint('glaze', 0xb57221),
    waxAmberBright: paint('glaze', 0xe39e3b),
  };

  // 1. Grounded forged-iron corner bracket feet at gy = 0..3
  buildIronCornerFeet(g, pal);

  // 2. Weathered dark-oak body, 5 riveted forged-iron straps & heavy side carrying rings
  buildIronBandedBody(g, pal, isLod1);

  // 3. Gently arched vaulted lid with rivets, rear hinges & weathered scratch/rust tones
  buildArchedLid(g, pal, isLod1);

  // 4. Three distinct metal padlocks (brass, cold iron, antique bronze) & wax seals
  stampLockAndWaxSeal(
    g,
    pal,
    -14,
    pal.brassMid,
    pal.brassBright,
    pal.brassAntique,
    pal.waxCrimson,
    pal.waxCrimsonBright,
    false,
    isLod1
  );
  stampLockAndWaxSeal(
    g,
    pal,
    0,
    pal.steelMid,
    pal.steelBright,
    pal.steelDeep,
    pal.waxIndigo,
    pal.waxIndigoBright,
    true,
    isLod1
  );
  stampLockAndWaxSeal(
    g,
    pal,
    14,
    pal.bronzeMid,
    pal.bronzeBright,
    pal.bronzeVerdigris,
    pal.waxAmber,
    pal.waxAmberBright,
    false,
    isLod1
  );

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
