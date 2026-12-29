/**
 * @file src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/cul_p2_trap_decoy_chest.js
 * Pack: pack_c6_labyrinth_floors_and_ff_crystals
 * Ornate labyrinth trap-decoy treasure chest: dark-ebony banded timber body grounded
 * on iron-shod feet at gy = 0 with scorched dungeon dust around the base, gilded-brass
 * corner filigree, fake ruby cabochons on a domed lid, slightly misaligned front lid
 * seam revealing a taut copper trip-wire tension pin, oversized ornate keyhole flanked
 * by twin brass dart-vent ports, rear iron hinges, and heavy side carrying rings.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../../core/authoring/PortDeclarations.js';

export const entryId = 'c6_lab_trap_decoy_chest';

export const spec = Object.freeze({
  id: entryId,
  name: '迷宫机关诱饵宝箱',
  category: 'furnishing',
  subCategory: 'labyrinth_chest',
  voxelSizeMeters: 0.012,
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'trap_chest',
  storageProfile: Object.freeze({ kind: 'decoy_chest', slots: 4 }),
  articulationMetadata: Object.freeze({ lidHinge: 'rear_top_edge', trapMechanism: 'spring_needle_hasp' }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_trap_decoy_chest_front',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.68 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.34, z: 0.24 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.76 }) }),
    }),
  ]),
});

export const atomicSpec = hostSpec(
  {
    id: 'decoy_storage',
    kind: 'storage',
    socket: 'sock_trap_decoy_chest_front',
    at: [0, 0.26, 0],
    slots: 4,
    accepts: ['coin_pouch', 'curio', 'small_prop'],
  },
  {
    id: 'trap_tell_clue',
    kind: 'clue',
    socket: 'sock_trap_decoy_chest_front',
    at: [0, 0.30, 0.215],
  }
);

const VS = 0.012;
const GRID_W = 68;
const GRID_H = 48;
const GRID_D = 44;
const CX = 34;
const CZ = 22;

function hash2D(x, z, seed) {
  let h = ((x * 374761393) ^ (z * 668265263) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/**
 * Builds grounded iron-shod chest feet at gy = 0..3 and subtle scorched dungeon
 * dust drifts around the chest base.
 */
function buildBaseFeetAndDust(g, pal, isLod1) {
  // 1. Subtle scorched dungeon dust & soot apron grounded at gy = 0 around the base
  for (let dz = -19; dz <= 19; dz += 1) {
    for (let dx = -30; dx <= 30; dx += 1) {
      const outsideBody = Math.abs(dx) > 25 || Math.abs(dz) > 14;
      if (!outsideBody) continue;
      const dist = Math.max(Math.abs(dx) - 26, Math.abs(dz) - 15);
      if (dist > 3.5) continue;

      const x = CX + dx;
      const z = CZ + dz;
      const h = hash2D(x, z, 31);
      if (h > (isLod1 ? 0.62 : 0.42)) {
        const dustFn = h > 0.78 ? pal.dustPale : h > 0.58 ? pal.dustMid : pal.dustSoot;
        g.set(x, 0, z, dustFn(x, 0, z), 'soil');
      }
    }
  }

  // 2. Four heavy forged-iron shod corner feet grounded flat at gy = 0..3
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const fx0 = sx < 0 ? CX - 27 : CX + 21;
      const fx1 = sx < 0 ? CX - 21 : CX + 27;
      const fz0 = sz < 0 ? CZ - 16 : CZ + 11;
      const fz1 = sz < 0 ? CZ - 11 : CZ + 16;

      g.box(fx0, 0, fz0, fx1, 2, fz1, pal.ironDark, 'forged_metal');
      g.box(fx0, 3, fz0, fx1, 3, fz1, pal.giltAntique, 'brass');
    }
  }

  // Recessed ebony lower plinth apron connecting the feet at gy = 2..3
  g.box(CX - 25, 2, CZ - 14, CX + 25, 3, CZ + 14, pal.ebonyDark, 'timber');
}

/**
 * Builds the dark-ebony banded timber lower chest body (gy = 4..24) with vertical
 * iron/gilt straps, ornate gilded-brass corner filigree, and heavy side carrying rings.
 */
function buildChestBody(g, pal, isLod1) {
  const halfX = 27;
  const halfZ = 16;

  for (let y = 4; y <= 24; y += 1) {
    for (let dz = -halfZ; dz <= halfZ; dz += 1) {
      for (let dx = -halfX; dx <= halfX; dx += 1) {
        const x = CX + dx;
        const z = CZ + dz;

        const onShell = Math.abs(dx) >= halfX - 1 || Math.abs(dz) >= halfZ - 1 || y === 4 || y === 24;
        if (!onShell) {
          // Solid interior prevents hidden internal faces in greedy meshing
          g.set(x, y, z, 0x211713, 'timber');
          continue;
        }

        const isOuterFace = Math.abs(dx) === halfX || Math.abs(dz) === halfZ;
        const isVertStrap =
          Math.abs(dx) >= halfX - 2 ||
          (Math.abs(Math.abs(dx) - 10) <= 1 && Math.abs(dz) === halfZ);
        const isTrimBand = y === 4 || y === 5 || y === 23 || y === 24;
        const isCornerFiligree =
          isOuterFace &&
          ((Math.abs(dx) >= halfX - 5 && (y <= 8 || y >= 20)) ||
            (Math.abs(dz) >= halfZ - 4 && (y <= 8 || y >= 20)));

        if (isTrimBand && isOuterFace) {
          const trimFn = y === 5 || y === 24 ? pal.giltMid : pal.ironDark;
          g.set(x, y, z, trimFn(x, y, z), 'forged_metal');
        } else if (isVertStrap && isOuterFace) {
          const isEdgeTrim = Math.abs(Math.abs(dx) - 11) === 0 || Math.abs(dx) === halfX - 2;
          g.set(x, y, z, (isEdgeTrim ? pal.giltAntique : pal.ironMid)(x, y, z), 'forged_metal');
        } else if (isCornerFiligree) {
          const pattern = ((dx + y + dz) & 1) === 0;
          g.set(x, y, z, (pattern ? pal.giltBright : pal.giltAntique)(x, y, z), 'forged_metal');
        } else {
          // Dark-ebony horizontal timber planks with recessed seams
          const isSeam = y % 5 === 0;
          const plankFn = isSeam ? pal.ebonyDeep : Math.floor(y / 5) % 2 === 0 ? pal.ebonyMid : pal.ebonyDark;
          g.set(x, y, z, plankFn(x, y, z), 'timber');
        }
      }
    }
  }

  // Raised gilded-brass rivets along the vertical straps (LOD0 only)
  if (!isLod1) {
    for (const rdx of [-26, -10, 10, 26]) {
      for (const ry of [9, 14, 19]) {
        g.set(CX + rdx, ry, CZ + halfZ + 1, pal.giltBright(CX + rdx, ry, CZ + halfZ + 1), 'forged_metal');
        g.set(CX + rdx, ry, CZ - halfZ - 1, pal.giltBright(CX + rdx, ry, CZ - halfZ - 1), 'forged_metal');
      }
    }
  }

  // Heavy forged-iron side carrying rings on -X and +X ends (gy = 10..20)
  for (const sx of [-1, 1]) {
    const wallX = CX + sx * (halfX + 1);
    // Iron rosette mounting boss
    g.ellipsoid(wallX, 18, CZ, 0.9, 2.3, 2.3, pal.ironMid, 'forged_metal');
    g.set(wallX + sx, 18, CZ, pal.giltBright(wallX + sx, 18, CZ), 'forged_metal');

    // Heavy circular forged-iron drop ring hanging below the boss
    const ringPts = [];
    for (let i = 0; i <= 16; i += 1) {
      const ang = (i / 16) * Math.PI * 2;
      ringPts.push([
        wallX + sx * 1.3,
        14.2 + Math.sin(ang) * 3.8,
        CZ + Math.cos(ang) * 3.8,
      ]);
    }
    strand(g, ringPts, pal.ironDark, 0.7, 'forged_metal');
  }
}

/**
 * Builds the slightly misaligned vaulted domed lid (gy = 26..43) with arched
 * gilded-brass/iron bands, rear strap hinges, and 5 fake ruby cabochons in gold bezels.
 */
function buildMisalignedDomedLid(g, pal, isLod1) {
  const halfX = 27;
  const halfZ = 16;

  // Lid is shifted +1 voxel forward on the right-front edge (subtle misaligned seam!)
  for (let y = 26; y <= 43; y += 1) {
    const dy = y - 26;
    const archRatio = dy / 17.5;
    if (archRatio > 1.0) continue;
    const zSpan = Math.sqrt(Math.max(0, 1 - archRatio * archRatio)) * halfZ;
    const zCeil = Math.ceil(zSpan);

    for (let dx = -halfX; dx <= halfX; dx += 1) {
      // Subtle 1-voxel forward misalignment skewed toward the +X front side
      const zShift = dx >= -4 ? 1 : 0;

      for (let dz = -zCeil; dz <= zCeil; dz += 1) {
        if (Math.abs(dz) > zSpan + 0.35) continue;

        const x = CX + dx;
        const z = CZ + dz + zShift;
        if (z < 1 || z >= GRID_D - 1) continue;

        const onOuter =
          Math.abs(dx) >= halfX - 1 ||
          Math.abs(dz) >= zSpan - 1.1 ||
          y >= 42 ||
          y === 26;

        if (!onOuter) {
          g.set(x, y, z, 0x211713, 'timber');
          continue;
        }

        const isBand = Math.abs(dx) >= halfX - 2 || Math.abs(Math.abs(dx) - 10) <= 1;
        const isRim = y === 26;

        if (isRim) {
          g.set(x, y, z, pal.giltAntique(x, y, z), 'forged_metal');
        } else if (isBand) {
          const isGoldTrim = Math.abs(Math.abs(dx) - 11) === 0 || Math.abs(dx) === halfX - 2;
          g.set(x, y, z, (isGoldTrim ? pal.giltBright : pal.ironMid)(x, y, z), 'forged_metal');
        } else {
          const isSlatSeam = y % 4 === 0;
          g.set(x, y, z, (isSlatSeam ? pal.ebonyDeep : pal.ebonyMid)(x, y, z), 'timber');
        }
      }
    }
  }

  // Rear forged-iron barrel hinges linking body and lid along dz = -17 (gy = 21..30)
  for (const hdx of [-18, 18]) {
    g.box(CX + hdx - 2, 21, CZ - halfZ - 1, CX + hdx + 2, 29, CZ - halfZ - 1, pal.ironDark, 'forged_metal');
    g.box(CX + hdx - 3, 25, CZ - halfZ - 2, CX + hdx + 3, 26, CZ - halfZ - 1, pal.ironMid, 'forged_metal');
  }

  // Five fake ruby cabochons set in raised burnished-gold oval bezels on the domed lid
  const rubies = [
    { dx: 0, y: 43, dz: 1, rx: 3.1, ry: 1.6, rz: 2.5 },
    { dx: -18, y: 43, dz: 0, rx: 2.4, ry: 1.4, rz: 2.1 },
    { dx: 18, y: 43, dz: 1, rx: 2.4, ry: 1.4, rz: 2.1 },
    { dx: -18, y: 36, dz: 13, rx: 2.2, ry: 2.0, rz: 1.5 },
    { dx: 18, y: 36, dz: 14, rx: 2.2, ry: 2.0, rz: 1.5 },
  ];
  for (const rb of rubies) {
    const cx = CX + rb.dx;
    const cz = CZ + rb.dz;
    // Raised gilt-gold bezel ring
    g.ellipsoid(cx, rb.y, cz, rb.rx + 0.85, rb.ry, rb.rz + 0.85, pal.giltBright, 'forged_metal');
    // Glossy faux-ruby cabochon dome
    g.ellipsoid(cx, rb.y + 0.55, cz, rb.rx, rb.ry + 0.4, rb.rz, pal.rubyCrimson, 'glaze');
    if (!isLod1) {
      g.set(cx, Math.round(rb.y + rb.ry + 0.6), cz, pal.rubyHighlight(cx, Math.round(rb.y + rb.ry), cz), 'glaze');
    }
  }
}

/**
 * Builds the oversized ornate gilded-brass keyhole escutcheon, twin recessed
 * brass dart-vent ports, and the taut copper trip-wire tension pin peeking out
 * of the misaligned front lid seam (key visual clues for observant players).
 */
function buildTrapTellClues(g, pal, isLod1) {
  const frontZ = CZ + 16;

  // 1. Subtle recessed shadow gap at gy = 25 along the front seam to emphasize lid misalignment
  g.box(CX - 23, 25, frontZ, CX + 23, 25, frontZ, pal.boreShadow, 'timber');

  // 2. Thin taut copper trip-wire tension pin & coiled brass spring peeking out of the right front seam
  strand(
    g,
    [
      [CX + 6, 25, frontZ + 1],
      [CX + 16, 26, frontZ + 2],
    ],
    pal.copperWire,
    0,
    'metal'
  );
  // Small protruding copper tension pin & brass spring collar
  g.set(CX + 16, 26, frontZ + 2, pal.copperBright(CX + 16, 26, frontZ + 2), 'forged_metal');
  g.set(CX + 17, 25, frontZ + 1, pal.giltBright(CX + 17, 25, frontZ + 1), 'forged_metal');
  if (!isLod1) {
    g.set(CX + 11, 25, frontZ + 2, pal.copperBright(CX + 11, 25, frontZ + 2), 'forged_metal');
  }

  // 3. Oversized baroque gilded-brass keyhole escutcheon plate (gy = 17..29, dx in [-6..6])
  for (let y = 17; y <= 29; y += 1) {
    const dy = y - 23;
    const halfW = Math.abs(dy) <= 3 ? 6 : Math.abs(dy) <= 5 ? 5 : 3;
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const x = CX + dx;
      const isBorder = Math.abs(dx) === halfW || Math.abs(dy) >= 5;
      const cFn = isBorder ? pal.giltBright : pal.giltMid;
      g.set(x, y, frontZ + 1, cFn(x, y, frontZ + 1), 'forged_metal');
      if (Math.abs(dx) <= halfW - 1 && Math.abs(dy) <= 4) {
        g.set(x, y, frontZ + 2, pal.giltAntique(x, y, frontZ + 2), 'forged_metal');
      }
    }
  }

  // Deep central oversized keyhole slot (gy = 20..24, dx = 0)
  for (let y = 20; y <= 24; y += 1) {
    g.set(CX, y, frontZ + 2, pal.boreShadow(CX, y, frontZ + 2), 'timber');
  }
  g.set(CX - 1, 24, frontZ + 2, pal.boreShadow(CX - 1, 24, frontZ + 2), 'timber');
  g.set(CX + 1, 24, frontZ + 2, pal.boreShadow(CX + 1, 24, frontZ + 2), 'timber');

  // 4. Twin tiny brass dart-vent ports flanking the keyhole at (CX - 4, 24) and (CX + 4, 24)
  for (const sx of [-4, 4]) {
    const vx = CX + sx;
    // Bright protruding brass dart-vent muzzle ring
    for (let oy = -1; oy <= 1; oy += 1) {
      for (let ox = -1; ox <= 1; ox += 1) {
        if (ox === 0 && oy === 0) continue;
        g.set(vx + ox, 24 + oy, frontZ + 2, pal.giltBright(vx + ox, 24 + oy, frontZ + 2), 'forged_metal');
      }
    }
    // Dark recessed needle-dart vent bore
    g.set(vx, 24, frontZ + 2, pal.boreShadow(vx, 24, frontZ + 2), 'timber');
  }

  // Hinged gilt hasp tongue overlapping down from the lid onto the top of the lockplate
  g.box(CX - 2, 26, frontZ + 2, CX + 2, 31, frontZ + 2, pal.giltBright, 'forged_metal');
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const pal = {
    // Dark-ebony banded timber & recessed bore shadow
    ebonyDeep: paint('timber', 0x1c1410),
    ebonyDark: paint('timber', 0x2b1f19),
    ebonyMid: paint('timber', 0x3d2c24),
    boreShadow: paint('ashlar', 0x121012),

    // Scorched dungeon dust around the base
    dustSoot: paint('plaster', 0x2c2827),
    dustMid: paint('plaster', 0x4f4a46),
    dustPale: paint('plaster', 0x736c65),

    // Forged-iron banding, feet, hinges & carrying rings
    ironDark: paint('metal', 0x26292e),
    ironMid: paint('metal', 0x3e444d),

    // Ornate gilded-brass filigree, lockplate & copper trip-wire tension pin
    giltBright: paint('metal', 0xf2d172),
    giltMid: paint('metal', 0xcfa03e),
    giltAntique: paint('metal', 0x9e7424),
    copperWire: paint('metal', 0xd66e34),
    copperBright: paint('metal', 0xf59556),

    // Fake glossy ruby cabochons on the domed lid
    rubyCrimson: paint('glaze', 0xb81a2b),
    rubyHighlight: paint('glaze', 0xeb4254),
  };

  // 1. Iron-shod chest feet grounded at gy = 0 & scorched dungeon dust
  buildBaseFeetAndDust(g, pal, isLod1);

  // 2. Dark-ebony banded timber body, corner filigree & heavy side carrying rings
  buildChestBody(g, pal, isLod1);

  // 3. Slightly misaligned domed lid, rear iron hinges & fake ruby cabochons
  buildMisalignedDomedLid(g, pal, isLod1);

  // 4. Oversized ornate keyhole, twin brass dart-vent ports & copper trip-wire pin
  buildTrapTellClues(g, pal, isLod1);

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
