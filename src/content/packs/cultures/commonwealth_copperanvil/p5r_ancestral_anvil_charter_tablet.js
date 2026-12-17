/**
 * @file src/content/packs/cultures/commonwealth_copperanvil/p5r_ancestral_anvil_charter_tablet.js
 * Session 5 Phase 5 (Wave P5F34 / Seat neon02) standalone Part R relic module:
 * `c3_ca_relic_ancestral_anvil_charter_tablet` (`pack_c3_culture_commonwealth_copperanvil`).
 *
 * Ancestral First-Forge Orichalcum Anvil Charter Tablet
 * (先祖初锻山铜铁契碑):
 * - Stepped dark volcanic basalt forged plinth slab grounded strictly flush at
 *   y = 0 (`matte_voxel`) with chisel-beveled ashlar seams, recessed side grip
 *   grooves (`g.clear()`), and dark cinders lining the central hearth trough.
 * - Heavy twin-horn meteoric-iron anvil base (`metallic_forged`) bolted to the
 *   plinth via hexagonal orichalcum clamps: tapered conical left horn, stepped
 *   square right heel pierced with hardy and pritchel holes (`g.clear()`), and
 *   a constricted waist housing front/back ancestral forge-fire alcoves.
 * - Rose-gold orichalcum sacred charter stele mounted in a riveted mortise
 *   collar, framed by meteoric-iron corner gussets and seven silver-blue mithril
 *   relief seals representing the Seven Copperanvil Clans, crowned with a
 *   stepped gable pediment and crest finial.
 * - Resonant ancestral forge-fire embers in the anvil hearth and luminous
 *   mithril ancient seal-script runes etched across the recessed tablet faces
 *   (`emissive_glow`), attuned to S-rank Starfall Mithril badge holders.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c3_ca_relic_ancestral_anvil_charter_tablet';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c3_culture_commonwealth_copperanvil';
export const VOXEL_SIZE = 0.012;

const VS = VOXEL_SIZE;
const GRID_W = 56;
const GRID_H = 62;
const GRID_D = 34;

const CX = 28;
const CZ = 17;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '先祖初锻山铜铁契碑',
  nameEn: 'Ancestral First-Forge Orichalcum Anvil Charter Tablet',
  category: 'relic',
  subCategory: 'ancestral_charter_stele',
  voxelSizeMeters: VOXEL_SIZE,
  clanOrigin: 'copperanvil_seven_clans',
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'charter_tablet_inspect',
      kind: 'inspect_relic',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.72 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.44 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.80 }),
        yawRad: 0,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'ancestral_charter_rune_clue',
      kind: 'clue',
      socket: 'charter_tablet_inspect',
      at: Object.freeze([0, 0.42, 0.06]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'ancestral_charter_inscription',
      kind: 'text',
      socket: 'charter_tablet_inspect',
      at: Object.freeze([0, 0.56, 0.06]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function hash3(x, y, z) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function setSafe(g, x, y, z, col, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= GRID_W || iy < 0 || iy >= GRID_H || iz < 0 || iz >= GRID_D) return;
  if (col != null && col !== 0) {
    g.set(ix, iy, iz, col, mat);
  }
}

function clearSafe(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= GRID_W || iy < 0 || iy >= GRID_H || iz < 0 || iz >= GRID_D) return;
  g.clear(ix, iy, iz);
}

/**
 * Builds the stepped dark basalt forged plinth slab flush at y = 0, with
 * chamfered ashlar bevels, recessed side carry-slots (`g.clear()`), and dark
 * forge cinder seams.
 */
function buildBasaltPlinth(g, p) {
  const tiers = [
    { y0: 0, y1: 1, hx: 22, hz: 12, cham: 3 },
    { y0: 2, y1: 3, hx: 20, hz: 11, cham: 3 },
    { y0: 4, y1: 5, hx: 18, hz: 10, cham: 2 },
  ];

  for (const t of tiers) {
    for (let y = t.y0; y <= t.y1; y++) {
      for (let dx = -t.hx; dx <= t.hx; dx++) {
        for (let dz = -t.hz; dz <= t.hz; dz++) {
          const ax = Math.abs(dx);
          const az = Math.abs(dz);
          if (ax + az > t.hx + t.hz - t.cham) continue;
          const x = CX + dx;
          const z = CZ + dz;
          const isEdge = ax === t.hx || az === t.hz || ax + az === t.hx + t.hz - t.cham;
          const isSeam = (ax === 7 || ax === 15) && y >= 2;
          const n = hash3(x, y, z);
          let col;
          if (isSeam) {
            col = p.basaltDeep(x, y, z);
          } else if (isEdge && y === t.y1) {
            col = p.basaltEdge(x, y, z);
          } else if (n > 0.65) {
            col = p.basaltMid(x, y, z);
          } else {
            col = p.basaltDark(x, y, z);
          }
          setSafe(g, x, y, z, col, 'matte_voxel');
        }
      }
    }
  }

  // Carved horizontal waist groove along tier 1 front/back and side grip notches
  for (let dx = -16; dx <= 16; dx++) {
    if (Math.abs(dx) % 8 === 0) continue;
    clearSafe(g, CX + dx, 2, CZ + 11);
    clearSafe(g, CX + dx, 2, CZ - 11);
  }
  for (let dz = -5; dz <= 5; dz++) {
    clearSafe(g, CX - 20, 2, CZ + dz);
    clearSafe(g, CX + 20, 2, CZ + dz);
  }

  // Forge cinder & dark slag hearth channel on top of plinth (y = 5)
  for (let dx = -7; dx <= 7; dx++) {
    for (let dz = -7; dz <= 7; dz++) {
      if (Math.abs(dz) >= 5 && Math.abs(dx) <= 6) {
        const x = CX + dx;
        const z = CZ + dz;
        const n = hash3(x, 5, z);
        setSafe(g, x, 5, z, n > 0.5 ? p.cinderChar(x, 5, z) : p.basaltDeep(x, 5, z), 'matte_voxel');
      }
    }
  }

  // Corner bronze-iron anchor brackets bolted into basalt slab
  const corners = [
    [-19, -10],
    [19, -10],
    [-19, 10],
    [19, 10],
  ];
  for (const [cdx, cdz] of corners) {
    for (let y = 1; y <= 3; y++) {
      setSafe(g, CX + cdx, y, CZ + cdz, p.ironDark(CX + cdx, y, CZ + cdz), 'metallic_forged');
    }
    setSafe(g, CX + cdx, 4, CZ + cdz, p.orichalcum(CX + cdx, 4, CZ + cdz), 'metallic_forged');
  }
}

/**
 * Builds the heavy twin-horn meteoric-iron anvil base (y = 6..21) bolted onto
 * the basalt plinth, with flared feet, hourglass waist, glowing ancestral
 * forge-fire alcoves, tapered left beak horn, and pierced square right heel.
 */
function buildTwinHornAnvil(g, p) {
  // 1. Flared heavy anvil feet (y = 6..9)
  for (let y = 6; y <= 9; y++) {
    const t = (y - 6) / 3;
    const hx = Math.round(14 - t * 3);
    const hz = Math.round(8 - t * 2);
    for (let dx = -hx; dx <= hx; dx++) {
      for (let dz = -hz; dz <= hz; dz++) {
        // Subtle arch notch under the center of the anvil foot at y = 6..7
        if (y <= 7 && Math.abs(dx) <= 4 && Math.abs(dz) >= hz - 1) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const isRim = Math.abs(dx) === hx || Math.abs(dz) === hz;
        const n = hash3(x, y, z);
        const col = isRim
          ? p.ironEdge(x, y, z)
          : n > 0.55
            ? p.ironMid(x, y, z)
            : p.ironDark(x, y, z);
        setSafe(g, x, y, z, col, 'metallic_forged');
      }
    }
  }

  // Heavy orichalcum tie-down bolts locking the anvil feet to the plinth
  const boltOffsets = [
    [-13, -7],
    [13, -7],
    [-13, 7],
    [13, 7],
    [-13, 0],
    [13, 0],
  ];
  for (const [bx, bz] of boltOffsets) {
    setSafe(g, CX + bx, 6, CZ + bz, p.orichalcumDark(CX + bx, 6, CZ + bz), 'metallic_forged');
    setSafe(g, CX + bx, 7, CZ + bz, p.orichalcumBright(CX + bx, 7, CZ + bz), 'metallic_forged');
  }

  // 2. Constricted hourglass anvil waist (y = 10..15)
  for (let y = 10; y <= 15; y++) {
    const mid = Math.abs(y - 12.5);
    const hx = Math.round(9 + mid * 1.15);
    const hz = Math.round(5 + mid * 0.65);
    for (let dx = -hx; dx <= hx; dx++) {
      for (let dz = -hz; dz <= hz; dz++) {
        const x = CX + dx;
        const z = CZ + dz;
        const isRib = Math.abs(dx) === 6 || Math.abs(dx) === hx;
        const col = isRib ? p.ironEdge(x, y, z) : p.ironMid(x, y, z);
        setSafe(g, x, y, z, col, 'metallic_forged');
      }
    }
  }

  // Seven mithril clan rivets inlaid along the anvil waist band (front & back)
  for (let i = -3; i <= 3; i++) {
    const rx = CX + i * 3;
    setSafe(g, rx, 14, CZ + 6, p.mithrilBright(rx, 14, CZ + 6), 'metallic_forged');
    setSafe(g, rx, 14, CZ - 6, p.mithrilBright(rx, 14, CZ - 6), 'metallic_forged');
  }

  // Front & back hollowed ancestral forge-fire hearth alcoves in the waist
  for (let y = 10; y <= 13; y++) {
    const halfW = y === 13 ? 3 : 4;
    for (let dx = -halfW; dx <= halfW; dx++) {
      // Clear outer cavity
      for (const side of [-1, 1]) {
        clearSafe(g, CX + dx, y, CZ + side * 6);
        clearSafe(g, CX + dx, y, CZ + side * 5);
        // Inner glowing ancestral forge coals
        const isCore = Math.abs(dx) <= 2 && y <= 12;
        const x = CX + dx;
        const z = CZ + side * 4;
        if (y <= 12) {
          const coalCol = isCore
            ? p.forgeHot(x, y, z)
            : p.forgeEmber(x, y, z);
          setSafe(g, x, y, z, coalCol, 'emissive_glow');
        }
        // Subtle ember spill onto lower lip at y = 10
        if (y === 10 && Math.abs(dx) <= 3) {
          setSafe(
            g,
            x,
            10,
            CZ + side * 5,
            Math.abs(dx) <= 1 ? p.forgeHot(x, 10, CZ + side * 5) : p.forgeEmber(x, 10, CZ + side * 5),
            'emissive_glow',
          );
        }
      }
    }
  }

  // 3. Massive upper anvil body / working deck (y = 16..21)
  for (let y = 16; y <= 21; y++) {
    const spread = y >= 19 ? 13 : 11 + (y - 16);
    const hz = y >= 18 ? 7 : 6;
    for (let dx = -spread; dx <= spread; dx++) {
      for (let dz = -hz; dz <= hz; dz++) {
        const x = CX + dx;
        const z = CZ + dz;
        const isTop = y === 21;
        const isRim = Math.abs(dx) === spread || Math.abs(dz) === hz;
        let col;
        if (isTop && isRim) {
          col = p.ironBright(x, y, z);
        } else if (isTop) {
          col = hash3(x, y, z) > 0.5 ? p.ironEdge(x, y, z) : p.ironMid(x, y, z);
        } else if (isRim) {
          col = p.ironEdge(x, y, z);
        } else {
          col = p.ironDark(x, y, z);
        }
        setSafe(g, x, y, z, col, 'metallic_forged');
      }
    }
  }

  // Orichalcum trim band wrapping the anvil shoulder at y = 18
  for (let dx = -12; dx <= 12; dx++) {
    setSafe(g, CX + dx, 18, CZ + 7, p.orichalcum(CX + dx, 18, CZ + 7), 'metallic_forged');
    setSafe(g, CX + dx, 18, CZ - 7, p.orichalcum(CX + dx, 18, CZ - 7), 'metallic_forged');
  }

  // 4. Left tapered conical forging horn (dx = -13..-24, y = 16..21)
  for (let step = 1; step <= 11; step++) {
    const dx = -(13 + step);
    const t = step / 11;
    // Slight upward curve of the horn centerline
    const cy = 18.2 + t * 2.2;
    const ry = Math.max(0.8, 2.8 * (1 - t * 0.72));
    const rz = Math.max(0.8, 4.8 * (1 - t * 0.80));
    for (let y = 15; y <= 21; y++) {
      for (let dz = -5; dz <= 5; dz++) {
        const ny = (y - cy) / ry;
        const nz = dz / rz;
        if (ny * ny + nz * nz <= 1.0) {
          const x = CX + dx;
          const z = CZ + dz;
          const isHighlight = y >= cy + ry * 0.35;
          const col = isHighlight
            ? p.ironBright(x, y, z)
            : step % 3 === 0
              ? p.ironEdge(x, y, z)
              : p.ironMid(x, y, z);
          setSafe(g, x, y, z, col, 'metallic_forged');
        }
      }
    }
  }
  // Ornate orichalcum collar ring at left horn root
  for (let y = 16; y <= 20; y++) {
    for (let dz = -5; dz <= 5; dz++) {
      if (Math.abs(dz) === 5 || y === 16 || y === 20) {
        const x = CX - 13;
        const z = CZ + dz;
        setSafe(g, x, y, z, p.orichalcum(x, y, z), 'metallic_forged');
      }
    }
  }

  // 5. Right stepped square-tapered heel horn (dx = +14..+23, y = 17..21)
  for (let step = 1; step <= 10; step++) {
    const dx = 13 + step;
    const t = step / 10;
    const yMin = Math.round(17 + t * 2.4);
    const hz = Math.max(2, Math.round(6 - t * 3.2));
    for (let y = yMin; y <= 21; y++) {
      for (let dz = -hz; dz <= hz; dz++) {
        const x = CX + dx;
        const z = CZ + dz;
        const isTop = y === 21;
        const isEdge = Math.abs(dz) === hz || step === 10;
        const col = isTop
          ? p.ironBright(x, y, z)
          : isEdge
            ? p.ironEdge(x, y, z)
            : p.ironMid(x, y, z);
        setSafe(g, x, y, z, col, 'metallic_forged');
      }
    }
  }
  // Orichalcum collar ring at right heel root
  for (let y = 17; y <= 21; y++) {
    for (let dz = -6; dz <= 6; dz++) {
      if (Math.abs(dz) === 6 || y === 17) {
        const x = CX + 13;
        const z = CZ + dz;
        setSafe(g, x, y, z, p.orichalcum(x, y, z), 'metallic_forged');
      }
    }
  }

  // Authentic hardy hole (square) and pritchel hole (small) punched via g.clear()
  for (let y = 18; y <= 21; y++) {
    clearSafe(g, CX + 16, y, CZ);
    clearSafe(g, CX + 17, y, CZ);
    clearSafe(g, CX + 16, y, CZ + 1);
    clearSafe(g, CX + 17, y, CZ + 1);
    clearSafe(g, CX + 20, y, CZ);
  }
}

/**
 * Builds the rose-gold orichalcum sacred charter stele rising from a bolted
 * mortise collar (y = 21..57), with meteoric-iron corner gussets, recessed
 * dark bronze-iron inscription plates, and seven silver-blue mithril relief seals.
 */
function buildCharterStele(g, p) {
  // 1. Heavy mortise collar & clamping brackets anchoring stele to anvil deck (y = 21..24)
  for (let y = 21; y <= 24; y++) {
    const hx = y <= 22 ? 12 : 11;
    const hz = y <= 22 ? 5 : 4;
    for (let dx = -hx; dx <= hx; dx++) {
      for (let dz = -hz; dz <= hz; dz++) {
        const x = CX + dx;
        const z = CZ + dz;
        const isClamp = Math.abs(dx) >= hx - 1 || Math.abs(dx) === 5;
        const col = isClamp
          ? p.ironEdge(x, y, z)
          : y === 24
            ? p.orichalcumBright(x, y, z)
            : p.orichalcumDark(x, y, z);
        setSafe(g, x, y, z, col, 'metallic_forged');
      }
    }
  }

  // Twin resonant forge-fire channels rising from anvil collar into tablet base
  for (let y = 21; y <= 24; y++) {
    for (const sx of [-3, 3]) {
      setSafe(g, CX + sx, y, CZ + 5, p.forgeHot(CX + sx, y, CZ + 5), 'emissive_glow');
      setSafe(g, CX + sx, y, CZ - 5, p.forgeHot(CX + sx, y, CZ - 5), 'emissive_glow');
    }
  }

  // 2. Main rose-gold orichalcum sacred charter stele body (y = 25..53)
  for (let y = 25; y <= 53; y++) {
    // Stepped gable taper at the upper pediment (y = 48..53)
    let hx = 10;
    if (y >= 49) hx = 9;
    if (y >= 51) hx = 7;
    if (y >= 53) hx = 5;
    const hz = y >= 50 ? 3 : 4;

    for (let dx = -hx; dx <= hx; dx++) {
      for (let dz = -hz; dz <= hz; dz++) {
        const x = CX + dx;
        const z = CZ + dz;
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        const isOuterFrame = ax >= hx - 1 || y === 25 || y === 47 || y >= 51;
        const isCornerGusset = ax >= hx - 1 && (y <= 28 || (y >= 45 && y <= 48));
        let col;
        if (isCornerGusset) {
          col = p.ironBright(x, y, z);
        } else if (isOuterFrame) {
          const n = hash3(x, y, z);
          col = ax === hx || y === 47
            ? p.orichalcumBright(x, y, z)
            : n > 0.5
              ? p.orichalcum(x, y, z)
              : p.orichalcumDark(x, y, z);
        } else if (az >= hz - 1) {
          // Dark hammered meteoric-iron / patinated bronze inner tablet plate
          col = hash3(x, y, z) > 0.55 ? p.tabletPlateMid(x, y, z) : p.tabletPlateDark(x, y, z);
        } else {
          col = p.orichalcumDark(x, y, z);
        }
        setSafe(g, x, y, z, col, 'metallic_forged');
      }
    }
  }

  // Recess the front and back inscription wells by 1 voxel (`g.clear()`)
  for (let y = 27; y <= 45; y++) {
    for (let dx = -7; dx <= 7; dx++) {
      clearSafe(g, CX + dx, y, CZ + 4);
      clearSafe(g, CX + dx, y, CZ - 4);
    }
  }

  // Vertical decorative side flutes recessed on left & right stele edges
  for (let y = 29; y <= 44; y++) {
    clearSafe(g, CX - 10, y, CZ);
    clearSafe(g, CX + 10, y, CZ);
  }

  // 3. Crowning twin-anvil & hammer crest finial (y = 54..57)
  for (let dx = -4; dx <= 4; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      setSafe(g, CX + dx, 54, CZ + dz, p.orichalcum(CX + dx, 54, CZ + dz), 'metallic_forged');
    }
  }
  for (let dx = -3; dx <= 3; dx++) {
    for (let dz = -1; dz <= 1; dz++) {
      const col = Math.abs(dx) === 3 ? p.orichalcumBright(CX + dx, 55, CZ + dz) : p.mithril(CX + dx, 55, CZ + dz);
      setSafe(g, CX + dx, 55, CZ + dz, col, 'metallic_forged');
    }
  }
  // Crown central peak & tiny twin horn finials
  for (const sx of [-4, 4]) {
    setSafe(g, CX + sx, 55, CZ, p.orichalcumBright(CX + sx, 55, CZ), 'metallic_forged');
  }
  for (let dx = -1; dx <= 1; dx++) {
    setSafe(g, CX + dx, 56, CZ, p.mithrilBright(CX + dx, 56, CZ), 'metallic_forged');
  }
  setSafe(g, CX, 57, CZ, p.mithrilBright(CX, 57, CZ), 'metallic_forged');

  // 4. Seven Mithril Clan Relief Seals (6 pilaster seals + 1 grand S-rank pediment seal)
  const sideSealYs = [31, 36, 41];
  for (const sy of sideSealYs) {
    for (const sideX of [-9, 9]) {
      for (const sideZ of [-4, 4]) {
        setSafe(g, CX + sideX, sy, CZ + sideZ, p.mithrilBright(CX + sideX, sy, CZ + sideZ), 'metallic_forged');
        setSafe(g, CX + sideX, sy + 1, CZ + sideZ, p.mithril(CX + sideX, sy + 1, CZ + sideZ), 'metallic_forged');
      }
    }
  }

  // Grand S-rank Starfall Mithril Crest Medallion on pediment (y = 48..52)
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      if (Math.abs(dx) + Math.abs(dy) > 3) continue;
      const x = CX + dx;
      const y = 50 + dy;
      const isCenter = dx === 0 && dy === 0;
      const isCross = dx === 0 || dy === 0;
      for (const sideZ of [-3, 3]) {
        const z = CZ + sideZ;
        if (isCenter) {
          setSafe(g, x, y, z, p.mithrilGlowCore(x, y, z), 'emissive_glow');
        } else if (isCross) {
          setSafe(g, x, y, z, p.mithrilGlow(x, y, z), 'emissive_glow');
        } else {
          setSafe(g, x, y, z, p.mithrilBright(x, y, z), 'metallic_forged');
        }
      }
    }
  }
}

/**
 * Etches luminous ancient mithril seal-script runes and resonant ancestral
 * forge-fire filigree into the recessed front and back tablet faces.
 */
function buildGlowingMithrilRunes(g, p) {
  // 15x17 pixel-crisp ancient seal-script & dwarven charter rune glyph matrix
  // Row 0 = top (y = 44), Row 16 = bottom (y = 28)
  // 'M' = mithril arcane cyan glow, 'F' = ancestral forge-fire amber resonance
  const frontGlyphs = [
    '..FFF..M..FFF..',
    '..F...MMM...F..',
    '.....M.F.M.....',
    '.MMMM..M..MMMM.',
    '.M..M.MMM.M..M.',
    '.MMMM..M..MMMM.',
    '....M.....M....',
    '.MM.MMMMMMM.MM.',
    '.M....M.M....M.',
    '.MM.MM.F.MM.MM.',
    '....M.MMM.M....',
    '.MMMM..M..MMMM.',
    '.M..M.M.M.M..M.',
    '.M..M..M..M..M.',
    '....FFFFFFF....',
    '..FF..MMM..FF..',
    '..F....F....F..',
  ];

  // Rear face carries the Seven-Clan Oath Seal & vertical furnace-conduit runes
  const backGlyphs = [
    '....M..F..M....',
    '...MM.FFF.MM...',
    '......M.M......',
    '..MMMM.M.MMMM..',
    '..M....M....M..',
    '..M.MMMMMMM.M..',
    '....M..F..M....',
    '...MM.FFF.MM...',
    '....M..F..M....',
    '..M.MMMMMMM.M..',
    '..M....M....M..',
    '..MMMM.M.MMMM..',
    '......M.M......',
    '...MM..F..MM...',
    '....FFFFFFF....',
    '.....F...F.....',
    '.....F...F.....',
  ];

  const stampFace = (rows, zFace) => {
    for (let r = 0; r < rows.length; r++) {
      const y = 44 - r;
      const line = rows[r];
      for (let c = 0; c < line.length; c++) {
        const ch = line[c];
        if (ch === '.') continue;
        const x = CX - 7 + c;
        let col;
        if (ch === 'M') {
          col = (r + c) % 3 === 0 ? p.mithrilGlowCore(x, y, zFace) : p.mithrilGlow(x, y, zFace);
        } else {
          col = (r + c) % 2 === 0 ? p.forgeHot(x, y, zFace) : p.forgeEmber(x, y, zFace);
        }
        setSafe(g, x, y, zFace, col, 'emissive_glow');
      }
    }
  };

  // Etch on the recessed inner tablet face (z = CZ +/- 3)
  stampFace(frontGlyphs, CZ + 3);
  stampFace(backGlyphs, CZ - 3);

  // Subtle vertical forge-resonance filaments along the stele side flutes
  for (let y = 31; y <= 42; y += 2) {
    setSafe(g, CX - 9, y, CZ, p.forgeEmber(CX - 9, y, CZ), 'emissive_glow');
    setSafe(g, CX + 9, y, CZ, p.forgeEmber(CX + 9, y, CZ), 'emissive_glow');
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const p = {
    // Dark volcanic basalt plinth & hearth cinders (`matte_voxel`)
    basaltDark: paint('plaster', 0x26282e),
    basaltMid: paint('plaster', 0x353842),
    basaltEdge: paint('plaster', 0x484d58),
    basaltDeep: paint('plaster', 0x1a1c21),
    cinderChar: paint('plaster', 0x2c221e),

    // Heavy meteoric-iron anvil & tablet inner plate (`metallic_forged`)
    ironDark: paint('metal', 0x313640),
    ironMid: paint('metal', 0x48505e),
    ironEdge: paint('metal', 0x626d7f),
    ironBright: paint('metal', 0x7e8a9e),
    tabletPlateDark: paint('metal', 0x2a2422),
    tabletPlateMid: paint('metal', 0x3b312d),

    // Rose-gold divine orichalcum stele & bolts (`metallic_forged`)
    orichalcumDark: paint('metal', 0x9b5a36),
    orichalcum: paint('metal', 0xc77d4b),
    orichalcumBright: paint('metal', 0xe5a46c),

    // Seven-clan starfall mithril relief seals (`metallic_forged`)
    mithril: paint('metal', 0xaec4d8),
    mithrilBright: paint('metal', 0xd6e8f6),

    // Resonant ancestral forge-fire & glowing mithril script (`emissive_glow`)
    forgeEmber: paint('glaze', 0xe85a1c),
    forgeHot: paint('glaze', 0xffaa38),
    mithrilGlow: paint('glaze', 0x6cd8ff),
    mithrilGlowCore: paint('glaze', 0xc8f4ff),
  };

  buildBasaltPlinth(g, p);
  buildTwinHornAnvil(g, p);
  buildCharterStele(g, p);
  buildGlowingMithrilRunes(g, p);

  return finish(
    id,
    g,
    { ...ctx, lod: lodLevel, lodLevel },
    {
      spec,
      atomicSpec,
      groundOffsetY: 0,
      kineticParts,
    },
  );
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.288, y: 0, z: -0.150 }),
  max: Object.freeze({ x: 0.288, y: 0.696, z: 0.150 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 2,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'relic_stele',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '先祖初锻山铜铁契碑',
  nameEn: 'Ancestral First-Forge Orichalcum Anvil Charter Tablet',
  lore: '铜砧七氏族开山立盟时以第一炉神代山铜与陨铁共锻的圣契方碑，基座铸成重型双角铁砧形制，碑面秘银古篆唯S级星陨秘银铭牌持有者可引动先祖炉火共鸣。',
  category: 'relic',
  domain: 'cultures',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'copperanvil', 'orichalcum', 'anvil', 'charter_tablet', 'mithril_runes']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'relic',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 3,
    maxVertices: 45000,
    declaredVertices: 24000,
    maxDrawCalls: 4,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'metallic_forged', 'emissive_glow']),
    instanced: true,
    voxelSizeMeters: VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads']),
  }),
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
