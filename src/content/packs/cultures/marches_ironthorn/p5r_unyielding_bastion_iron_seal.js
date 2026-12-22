/**
 * @file src/content/packs/cultures/marches_ironthorn/p5r_unyielding_bastion_iron_seal.js
 * Session 5 Phase 5 (Wave P5F35 / Seat neon02) standalone Part R relic module:
 * `c3_it_relic_unyielding_bastion_iron_seal` (`pack_c3_culture_marches_ironthorn`).
 *
 * Ironthorn Lord-Marshal Unyielding Bastion Black-Iron Tally Seal
 * (铁荆镇北元帅黑铁兵符):
 * - Stepped frost-granite display plinth grounded strictly flush at y = 0
 *   (`stone_ashlar`), carved with recessed side grip slots (`g.clear()`), twelve
 *   frost-ridge beacon notches, ancient frost-ward rune channels, and a recessed
 *   dark slate velvet cushion pad cradling the seal.
 * - Heavy black-iron two-part interlocking tiger-wolf bastion tally seal
 *   (`metallic_forged`) with polygonal fortress glacis ramparts, pierced
 *   embrasures (`g.clear()`), left dire-wolf half and right armored snow-tiger
 *   half joined along a precision jagged sawtooth mating seam (`g.clear()`),
 *   crowned by a thorny ironthorn crest and split suspension ring.
 * - Cold glacier-cyan frost-ward rune inlays along the plinth panels and cold
 *   beacon-flame resonance glowing within the interlocking blade-teeth seam and
 *   twin beast eyes (`emissive_glow`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c3_it_relic_unyielding_bastion_iron_seal';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c3_culture_marches_ironthorn';
export const VOXEL_SIZE = 0.008;

const VS = VOXEL_SIZE;
const GRID_W = 48;
const GRID_H = 38;
const GRID_D = 32;

const CX = 24;
const CZ = 16;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '铁荆镇北元帅黑铁兵符',
  nameEn: 'Ironthorn Lord-Marshal Unyielding Bastion Black-Iron Tally Seal',
  category: 'relic',
  subCategory: 'marshal_tally_seal',
  voxelSizeMeters: VOXEL_SIZE,
  garrisonJurisdiction: 'frost_ridge_twelve_beacons',
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'iron_seal_inspect',
      kind: 'inspect_relic',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.54 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.32 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.62 }),
        yawRad: 0,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'bastion_tally_clue',
      kind: 'clue',
      socket: 'iron_seal_inspect',
      at: Object.freeze([0, 0.16, 0.04]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'frost_ward_plinth_inscription',
      kind: 'text',
      socket: 'iron_seal_inspect',
      at: Object.freeze([0, 0.04, 0.09]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'tally_half_wolf_left',
    mode: 'actuator',
    axis: Object.freeze([-1, 0, 0]),
    pivot: Object.freeze([-0.056, 0.168, 0]),
    amplitudeMeters: 0.014,
    speedRadPerSec: 0.45,
    description: 'Left black-iron dire-wolf bastion tally half sliding along interlocking teeth',
  }),
  Object.freeze({
    id: 'tally_half_tiger_right',
    mode: 'actuator',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([0.056, 0.168, 0]),
    amplitudeMeters: 0.014,
    speedRadPerSec: 0.45,
    description: 'Right black-iron armored tiger bastion tally half sliding along interlocking teeth',
  }),
]);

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
 * Builds the stepped frost-granite display plinth flush at y = 0, with dark
 * slate velvet cushion bed, corner ironthorn clasps, and glowing ancient
 * frost-ward rune inlays across the front and rear plinth faces.
 */
function buildFrostGranitePlinth(g, p) {
  const tiers = [
    { y0: 0, y1: 2, hx: 20, hz: 12, cham: 3 },
    { y0: 3, y1: 6, hx: 18, hz: 10, cham: 2 },
    { y0: 7, y1: 8, hx: 19, hz: 11, cham: 3 },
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
          const n = hash3(x, y, z);
          let col;
          if (isEdge && y === t.y1) {
            col = p.graniteFrost(x, y, z);
          } else if (n > 0.62) {
            col = p.graniteLight(x, y, z);
          } else if (n > 0.25) {
            col = p.graniteMid(x, y, z);
          } else {
            col = p.graniteDark(x, y, z);
          }
          setSafe(g, x, y, z, col, 'stone_ashlar');
        }
      }
    }
  }

  // Carved horizontal side grip recesses on plinth waist (g.clear())
  for (let dz = -4; dz <= 4; dz++) {
    clearSafe(g, CX - 18, 4, CZ + dz);
    clearSafe(g, CX - 18, 5, CZ + dz);
    clearSafe(g, CX + 18, 4, CZ + dz);
    clearSafe(g, CX + 18, 5, CZ + dz);
  }

  // Recessed front & back frost-ward inscription wells (y = 4..5)
  for (let y = 4; y <= 5; y++) {
    for (let dx = -13; dx <= 13; dx++) {
      clearSafe(g, CX + dx, y, CZ + 10);
      clearSafe(g, CX + dx, y, CZ - 10);
    }
  }

  // Ancient frost-ward rune inlays etched into the recessed plinth panels
  // 27-wide rune strip (row 0 = y=5, row 1 = y=4)
  const frostRuneRows = [
    '.R.RRR.R.R.RRR.R.R.RRR.R.R.',
    '.RRR.R.RRR..R..RRR.R.RRR.R.',
  ];
  for (let r = 0; r < frostRuneRows.length; r++) {
    const y = 5 - r;
    const line = frostRuneRows[r];
    for (let c = 0; c < line.length; c++) {
      if (line[c] !== 'R') continue;
      const x = CX - 13 + c;
      const colF = (c + r) % 3 === 0 ? p.frostCore(x, y, CZ + 9) : p.frostRune(x, y, CZ + 9);
      const colB = (c + r) % 3 === 0 ? p.frostCore(x, y, CZ - 9) : p.frostRune(x, y, CZ - 9);
      setSafe(g, x, y, CZ + 9, colF, 'emissive_glow');
      setSafe(g, x, y, CZ - 9, colB, 'emissive_glow');
    }
  }

  // Twelve frost-ridge beacon notches along the plinth cornice (6 front, 6 back)
  const beaconXs = [-12, -7, -2, 2, 7, 12];
  for (const bx of beaconXs) {
    setSafe(g, CX + bx, 7, CZ + 11, p.beaconAmber(CX + bx, 7, CZ + 11), 'emissive_glow');
    setSafe(g, CX + bx, 7, CZ - 11, p.beaconAmber(CX + bx, 7, CZ - 11), 'emissive_glow');
  }

  // Forged ironthorn corner clasps anchoring the frost-granite plinth
  const corners = [
    [-18, -10],
    [18, -10],
    [-18, 10],
    [18, 10],
  ];
  for (const [cdx, cdz] of corners) {
    for (let y = 1; y <= 8; y++) {
      const col = y === 8 || y === 2
        ? p.steelBright(CX + cdx, y, CZ + cdz)
        : p.blackIronMid(CX + cdx, y, CZ + cdz);
      setSafe(g, CX + cdx, y, CZ + cdz, col, 'metallic_forged');
    }
  }

  // Recessed dark slate velvet cushion pad (y = 8..9) cradling the heavy seal
  for (let dx = -15; dx <= 15; dx++) {
    for (let dz = -7; dz <= 7; dz++) {
      if (Math.abs(dx) + Math.abs(dz) > 20) continue;
      const x = CX + dx;
      const z = CZ + dz;
      const isBorder = Math.abs(dx) === 15 || Math.abs(dz) === 7;
      setSafe(
        g,
        x,
        8,
        z,
        isBorder ? p.velvetDeep(x, 8, z) : p.velvetMid(x, 8, z),
        'cloth_velvet',
      );
      if (!isBorder && Math.abs(dx) <= 13 && Math.abs(dz) <= 5) {
        const isTuft = (Math.abs(dx) % 4 === 2) && (Math.abs(dz) % 3 === 1);
        setSafe(
          g,
          x,
          9,
          z,
          isTuft ? p.velvetDeep(x, 9, z) : p.velvetPlush(x, 9, z),
          'cloth_velvet',
        );
      }
    }
  }
}

/**
 * Returns the exact interlocking sawtooth seam X offset at height y, so left
 * and right tally halves form sharp alternating blade-teeth (`刃齿严丝合缝`).
 */
function seamCenterDx(y) {
  // Alternating jagged blade teeth every 3 voxels in height
  const phase = ((y - 10) % 6 + 6) % 6;
  if (phase === 0 || phase === 1) return -1;
  if (phase === 3 || phase === 4) return 1;
  return 0;
}

/**
 * Builds the heavy black-iron two-part interlocking tiger-wolf bastion tally
 * seal (y = 10..35), with polygonal fortress ramparts, pierced embrasures,
 * snarling left dire-wolf & right snow-tiger reliefs, jagged mating teeth,
 * cold beacon-flame seam resonance, and thorny ironthorn crown apex.
 */
function buildInterlockingTallySeal(g, p) {
  // 1. Bastion Fortress Base & Glacis Ramparts (y = 10..16)
  for (let y = 10; y <= 16; y++) {
    const t = (y - 10) / 6;
    const hx = Math.round(14 - t * 2);
    const hz = Math.round(5 - t * 1);
    const seamDx = seamCenterDx(y);

    for (let dx = -hx; dx <= hx; dx++) {
      for (let dz = -hz; dz <= hz; dz++) {
        // Bastion corner bevels
        if (Math.abs(dx) + Math.abs(dz) > hx + hz - 2) continue;
        // Leave exact 1-voxel jagged interlocking mating seam at dx === seamDx
        if (dx === seamDx) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const isToothEdge = Math.abs(dx - seamDx) === 1;
        const isParapet = y === 16 && (Math.abs(dz) === hz || Math.abs(dx) === hx);
        const isMerlon = y === 16 && Math.abs(dx) % 3 === 1 && Math.abs(dz) === hz;

        let col;
        if (isToothEdge) {
          col = p.steelBright(x, y, z);
        } else if (isMerlon) {
          col = p.steelEdge(x, y, z);
        } else if (isParapet) {
          col = p.blackIronEdge(x, y, z);
        } else {
          col = hash3(x, y, z) > 0.55 ? p.blackIronMid(x, y, z) : p.blackIronDark(x, y, z);
        }
        setSafe(g, x, y, z, col, 'metallic_forged');
      }
    }
  }

  // Pierced fortress embrasure arrow-slits on bastion wall (g.clear())
  const slitXs = [-10, -6, 6, 10];
  for (const sx of slitXs) {
    for (let y = 12; y <= 14; y++) {
      clearSafe(g, CX + sx, y, CZ + 4);
      clearSafe(g, CX + sx, y, CZ - 4);
    }
    // Warm cold-beacon glint inside each bastion arrow-slit
    setSafe(g, CX + sx, 13, CZ + 3, p.beaconAmber(CX + sx, 13, CZ + 3), 'emissive_glow');
    setSafe(g, CX + sx, 13, CZ - 3, p.beaconAmber(CX + sx, 13, CZ - 3), 'emissive_glow');
  }

  // 2. Twin Heraldic Beast Body & Interlocking Crest Shield (y = 17..29)
  // Left half (dx < seamDx): Dire-Wolf Bastion Half
  // Right half (dx > seamDx): Armored Snow-Tiger Bastion Half
  for (let y = 17; y <= 29; y++) {
    const seamDx = seamCenterDx(y);
    // Shield/crest silhouette widens at chest (y=19..24) and tapers toward crown
    let hx = 12;
    if (y >= 24) hx = 11;
    if (y >= 26) hx = 9;
    if (y >= 28) hx = 7;

    const hz = y <= 25 ? 4 : 3;

    for (let dx = -hx; dx <= hx; dx++) {
      if (dx === seamDx) continue;
      const isLeftWolf = dx < seamDx;
      for (let dz = -hz; dz <= hz; dz++) {
        // Sculpted bevel on outer shoulders & front/back edges
        if (Math.abs(dx) === hx && Math.abs(dz) === hz) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const isToothEdge = Math.abs(dx - seamDx) === 1;
        const isOuterSpine = Math.abs(dx) === hx;

        // Distinct surface patterning:
        // Left wolf: angular forged iron fur-plates & jagged silver-steel ribs
        // Right tiger: transverse silver-inlaid tiger armor stripes
        let col;
        if (isToothEdge) {
          col = p.steelBright(x, y, z);
        } else if (isOuterSpine) {
          col = p.blackIronEdge(x, y, z);
        } else if (isLeftWolf) {
          const isWolfRib = ((dx + y) % 4 === 0) && Math.abs(dz) >= hz - 1;
          col = isWolfRib
            ? p.steelEdge(x, y, z)
            : hash3(x, y, z) > 0.5
              ? p.blackIronMid(x, y, z)
              : p.blackIronDark(x, y, z);
        } else {
          const isTigerStripe = (y % 3 === 0) && Math.abs(dx) >= 3 && Math.abs(dz) >= hz - 1;
          col = isTigerStripe
            ? p.steelBright(x, y, z)
            : hash3(x, y, z) > 0.5
              ? p.blackIronWarm(x, y, z)
              : p.blackIronDark(x, y, z);
        }
        setSafe(g, x, y, z, col, 'metallic_forged');
      }
    }
  }

  // 3. Sculpted Left Dire-Wolf Head & Snout projecting outward (-X, y = 20..27)
  // Snout & lower jaw
  for (let dx = -15; dx <= -11; dx++) {
    for (let y = 21; y <= 24; y++) {
      const hz = dx <= -14 ? 1 : 2;
      for (let dz = -hz; dz <= hz; dz++) {
        // Open snarling wolf mouth gap at y = 22, dx = -15..-13
        if (y === 22 && dx <= -13 && Math.abs(dz) <= 1) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const isFang = y === 22 && dx === -14 && Math.abs(dz) === 1;
        const col = isFang
          ? p.steelBright(x, y, z)
          : y === 24
            ? p.blackIronEdge(x, y, z)
            : p.blackIronMid(x, y, z);
        setSafe(g, x, y, z, col, 'metallic_forged');
      }
    }
  }
  // Swept-back pointed iron wolf ears (y = 26..29, dx = -12..-10)
  for (const ez of [-2, 2]) {
    setSafe(g, CX - 11, 26, CZ + ez, p.blackIronEdge(CX - 11, 26, CZ + ez), 'metallic_forged');
    setSafe(g, CX - 10, 27, CZ + ez, p.steelEdge(CX - 10, 27, CZ + ez), 'metallic_forged');
    setSafe(g, CX - 9, 28, CZ + ez, p.steelBright(CX - 9, 28, CZ + ez), 'metallic_forged');
  }
  // Fierce glowing wolf eyes (front & back profile)
  setSafe(g, CX - 12, 24, CZ + 2, p.beaconAmber(CX - 12, 24, CZ + 2), 'emissive_glow');
  setSafe(g, CX - 12, 24, CZ - 2, p.beaconAmber(CX - 12, 24, CZ - 2), 'emissive_glow');

  // 4. Sculpted Right Armored Snow-Tiger Head & Jaws projecting outward (+X, y = 20..27)
  for (let dx = 11; dx <= 15; dx++) {
    for (let y = 20; y <= 25; y++) {
      const hz = dx >= 14 ? 2 : 3;
      if (dx === 15 && (y === 20 || y === 25)) continue;
      for (let dz = -hz; dz <= hz; dz++) {
        // Snarling tiger jaw cavity at y = 21, dx = 13..15
        if (y === 21 && dx >= 13 && Math.abs(dz) <= 1) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const isCheekRuff = dx === 12 && Math.abs(dz) === hz;
        const col = isCheekRuff
          ? p.steelBright(x, y, z)
          : y >= 24
            ? p.blackIronEdge(x, y, z)
            : p.blackIronWarm(x, y, z);
        setSafe(g, x, y, z, col, 'metallic_forged');
      }
    }
  }
  // Rounded armored tiger ears (y = 26..27)
  for (const ez of [-2, 2]) {
    setSafe(g, CX + 11, 26, CZ + ez, p.blackIronEdge(CX + 11, 26, CZ + ez), 'metallic_forged');
    setSafe(g, CX + 10, 27, CZ + ez, p.steelBright(CX + 10, 27, CZ + ez), 'metallic_forged');
  }
  // Fierce glowing tiger eyes (front & back profile)
  setSafe(g, CX + 12, 24, CZ + 2, p.beaconAmber(CX + 12, 24, CZ + 2), 'emissive_glow');
  setSafe(g, CX + 12, 24, CZ - 2, p.beaconAmber(CX + 12, 24, CZ - 2), 'emissive_glow');

  // 5. Cold Beacon-Flame & Frost-Ward Resonance deep inside the jagged mating seam
  for (let y = 11; y <= 28; y++) {
    const seamDx = seamCenterDx(y);
    const x = CX + seamDx;
    // Recessed core glow inside the interlocking blade-teeth gap (dz = -1..+1)
    for (let dz = -1; dz <= 1; dz++) {
      const z = CZ + dz;
      const isNode = y % 3 === 0;
      const col = isNode ? p.frostCore(x, y, z) : p.frostRune(x, y, z);
      setSafe(g, x, y, z, col, 'emissive_glow');
    }
    // Keep outer front/back faces of seam cleanly recessed (g.clear()) so teeth silhouette pops
    clearSafe(g, x, y, CZ + 4);
    clearSafe(g, x, y, CZ - 4);
    clearSafe(g, x, y, CZ + 3);
    clearSafe(g, x, y, CZ - 3);
  }

  // 6. Ironthorn Crest Crown & Split Suspension Ring Apex (y = 30..35)
  for (let y = 30; y <= 33; y++) {
    const hx = y === 30 ? 6 : y === 31 ? 5 : 4;
    for (let dx = -hx; dx <= hx; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        // Keep central suspension ring eye open (`g.clear()` below)
        const x = CX + dx;
        const z = CZ + dz;
        const isEdge = Math.abs(dx) === hx || y === 33;
        const col = isEdge ? p.steelBright(x, y, z) : p.blackIronEdge(x, y, z);
        setSafe(g, x, y, z, col, 'metallic_forged');
      }
    }
  }
  // Punch genuine through-hole for the marshal lanyard suspension ring
  for (let y = 31; y <= 32; y++) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        clearSafe(g, CX + dx, y, CZ + dz);
      }
    }
  }
  // Three sharp forged ironthorn bramble spikes crowning the apex (y = 34..36)
  const spikes = [
    { dx: -4, h: 34 },
    { dx: 0, h: 36 },
    { dx: 4, h: 34 },
  ];
  for (const sp of spikes) {
    for (let y = 33; y <= sp.h; y++) {
      const col = y === sp.h
        ? p.steelBright(CX + sp.dx, y, CZ)
        : p.blackIronEdge(CX + sp.dx, y, CZ);
      setSafe(g, CX + sp.dx, y, CZ, col, 'metallic_forged');
    }
  }
  // Subtle frost-ward rune jewel set at crown base
  setSafe(g, CX, 30, CZ + 2, p.frostCore(CX, 30, CZ + 2), 'emissive_glow');
  setSafe(g, CX, 30, CZ - 2, p.frostCore(CX, 30, CZ - 2), 'emissive_glow');
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const p = {
    // Frost-granite stepped display plinth (`stone_ashlar`)
    graniteDark: paint('plaster', 0x38414c),
    graniteMid: paint('plaster', 0x4f5c6b),
    graniteLight: paint('plaster', 0x6b7a8c),
    graniteFrost: paint('plaster', 0x8ea0b2),

    // Dark slate velvet cushion pad (`cloth_velvet`)
    velvetDeep: paint('silk', 0x1b222e),
    velvetMid: paint('silk', 0x263142),
    velvetPlush: paint('silk', 0x334157),

    // Heavy black-iron & honed frost-steel tally seal (`metallic_forged`)
    blackIronDark: paint('metal', 0x1e2228),
    blackIronMid: paint('metal', 0x2d333d),
    blackIronWarm: paint('metal', 0x353136),
    blackIronEdge: paint('metal', 0x4a5362),
    steelEdge: paint('metal', 0x768598),
    steelBright: paint('metal', 0xa8b8cc),

    // Cold frost-ward runes & beacon-flame inlays (`emissive_glow`)
    frostRune: paint('glaze', 0x4cd4ff),
    frostCore: paint('glaze', 0xc2f6ff),
    beaconAmber: paint('glaze', 0xff9b36),
  };

  buildFrostGranitePlinth(g, p);
  buildInterlockingTallySeal(g, p);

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
  min: Object.freeze({ x: -0.164, y: 0, z: -0.100 }),
  max: Object.freeze({ x: 0.164, y: 0.296, z: 0.100 }),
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
    tag: 'relic_tally_seal',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '铁荆镇北元帅黑铁兵符',
  nameEn: 'Ironthorn Lord-Marshal Unyielding Bastion Black-Iron Tally Seal',
  lore: '历代铁荆镇北元帅调遣霜脊十二烽燧驻军的合契黑铁虎狼棱堡兵符，底座镌刻古老防寒铭文，两半兵符合拢时刃齿严丝合缝，威震北疆诸塞。',
  category: 'relic',
  domain: 'cultures',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'ironthorn', 'tally_seal', 'black_iron', 'bastion', 'frost_ward']),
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
    declaredVertices: 20000,
    maxDrawCalls: 4,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['stone_ashlar', 'cloth_velvet', 'metallic_forged', 'emissive_glow']),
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
