/**
 * @file src/content/packs/flora/rare_crops_orchards_and_crafts/p5r_beeswax_seal_stamp_kit.js
 * Phase 5 Wave P5A25 Craft - c9_har_beeswax_seal_stamp_kit (蜂蜡火漆印章盒组 / Beeswax Seal Stamp Kit).
 * High-precision hard-surface micro-voxel harvest artisan kit sculpted at 1/120m (0.00833m) grain:
 * hinged dovetail dark-walnut presentation box with inlaid brass corner brackets, clasp, hinges,
 * and open lid displaying a brass honeycomb-and-wheat crest (`metallic_forged`), interior tray
 * hollowed via `g.clear()` into partitioned compartments holding a turned-rosewood & brass seal
 * stamp, crimson and golden-amber beeswax sticks (`translucent_crystal` amber sheen), embossed wax
 * medallions, and an openwork brass candle warmer (`g.clear()` arched vents) with a warm glowing
 * tea-candle flame (`emissive_rune`) heating a brass melting spoon, grounded stably at y = 0.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_har_beeswax_seal_stamp_kit';
export const id = entryId;

const VS = 1 / 120; // ~0.00833m per voxel
const DIM_X = 60;
const DIM_Y = 44;
const DIM_Z = 48;

const SIZE_M = Object.freeze([0.4166, 0.2917, 0.2916]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['artisan_craft', 'beeswax_kit', 'wax_seal_stamp', 'harvest_relic', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'cargo',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'artisan_craft',
  style: 'harvest_beeswax_kit',
  portable: true,
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([]),
});

const PAL = Object.freeze({
  // Dark walnut dovetail box & inlay tones (wood_walnut)
  walnutDeep: 0x3b2316,
  walnutDark: 0x573420,
  walnutMid: 0x784a2d,
  walnutLight: 0xa66d46,

  // Turned rosewood stamp handle (wood_rosewood) & burgundy velvet tray lining (cloth_velvet)
  rosewoodDark: 0x4f1c1c,
  rosewoodMid: 0x7a2b28,
  trayBurgundy: 0x6e1f32,

  // Forged brass brackets, hinges, stamp die, candle warmer & spoon (metallic_forged)
  brassDeep: 0x6b4e1e,
  brassMid: 0xa67c32,
  brassBright: 0xd4a94e,
  brassGleam: 0xf2d683,

  // Crimson sealing wax sticks & embossed medallions (wax_seal)
  waxCrimsonDark: 0x7f141e,
  waxCrimsonMid: 0xb31d2c,
  waxCrimsonBright: 0xd93848,

  // Golden-amber beeswax sticks (translucent_crystal) & cream tea candle (wax_seal)
  amberWaxMid: 0xd97706,
  amberWaxBright: 0xfbbf24,
  candleCream: 0xf3e8d2,

  // Warm candle flame & glowing molten wax highlight (emissive_rune)
  flameOrange: 0xf97316,
  flameGold: 0xfde047,
  flameCore: 0xfffbeb,
});

function setMat(g, x, y, z, color, mat = 'wood_walnut') {
  const xi = Math.round(x);
  const yi = Math.round(y);
  const zi = Math.round(z);
  if (xi < 0 || xi >= DIM_X || yi < 0 || yi >= DIM_Y || zi < 0 || zi >= DIM_Z) return;
  g.set(xi, yi, zi, color, mat);
}

function clearAt(g, x, y, z) {
  const xi = Math.round(x);
  const yi = Math.round(y);
  const zi = Math.round(z);
  if (xi < 0 || xi >= DIM_X || yi < 0 || yi >= DIM_Y || zi < 0 || zi >= DIM_Z) return;
  g.clear(xi, yi, zi);
}

/**
 * Walnut dovetail presentation box base (x = 5..54, z = 12..39, y = 0..10),
 * hollowed interior trays via g.clear(), brass corner brackets, front clasp & rear hinges,
 * plus open hinged lid angled upright at ~102 deg (y = 10..35).
 */
function buildWalnutDovetailBox(g) {
  const x0 = 5;
  const x1 = 54;
  const z0 = 12;
  const z1 = 39;

  // Solid outer walnut box carcass (y = 0..10) with alternating dovetail corner fingers
  for (let y = 0; y <= 10; y++) {
    for (let x = x0; x <= x1; x++) {
      for (let z = z0; z <= z1; z++) {
        const isWallX = x <= x0 + 1 || x >= x1 - 1;
        const isWallZ = z <= z0 + 1 || z >= z1 - 1;
        const isCorner = (x <= x0 + 2 || x >= x1 - 2) && (z <= z0 + 2 || z >= z1 - 2);

        let col = PAL.walnutMid;
        if (y === 0) {
          col = PAL.walnutDeep;
        } else if (isCorner && y >= 2 && y <= 8) {
          // Alternating dovetail finger contrast
          col = Math.floor(y / 2) % 2 === 0 ? PAL.walnutLight : PAL.walnutDeep;
        } else if (isWallX || isWallZ) {
          col = (x + z) % 5 === 0 ? PAL.walnutDark : y === 10 ? PAL.walnutLight : PAL.walnutMid;
        } else {
          col = PAL.walnutDark;
        }
        setMat(g, x, y, z, col, 'wood_walnut');
      }
    }
  }

  // Hollow out the box interior cleanly via g.clear() (y = 3..10)
  for (let y = 3; y <= 10; y++) {
    for (let x = x0 + 2; x <= x1 - 2; x++) {
      for (let z = z0 + 2; z <= z1 - 2; z++) {
        clearAt(g, x, y, z);
      }
    }
  }

  // Rich burgundy-lined tray floor (y = 2)
  for (let x = x0 + 2; x <= x1 - 2; x++) {
    for (let z = z0 + 2; z <= z1 - 2; z++) {
      setMat(g, x, 2, z, PAL.trayBurgundy, 'cloth_velvet');
    }
  }

  // Interior walnut & brass-topped compartment dividers (y = 3..7)
  // Left divider separating seal stamp bay (x = 22), right divider separating warmer bay (x = 38)
  for (let y = 3; y <= 7; y++) {
    for (let z = z0 + 2; z <= z1 - 2; z++) {
      const col = y === 7 ? PAL.brassMid : PAL.walnutMid;
      const mat = y === 7 ? 'metallic_forged' : 'wood_walnut';
      setMat(g, 22, y, z, col, mat);
      setMat(g, 38, y, z, col, mat);
    }
  }
  // Sub-divider inside center bay separating wax sticks from medallions (z = 29)
  for (let y = 3; y <= 6; y++) {
    for (let x = 23; x <= 37; x++) {
      setMat(g, x, y, 29, y === 6 ? PAL.walnutLight : PAL.walnutMid, 'wood_walnut');
    }
  }

  // Forged-brass corner reinforcement L-brackets (top & bottom corners)
  const corners = [
    [x0, z0, 1, 1],
    [x1, z0, -1, 1],
    [x0, z1, 1, -1],
    [x1, z1, -1, -1],
  ];
  for (const [cx, cz, sx, sz] of corners) {
    for (const yBand of [1, 2, 9, 10]) {
      for (let k = 0; k <= 4; k++) {
        const col = yBand === 10 || yBand === 2 ? PAL.brassBright : PAL.brassDeep;
        setMat(g, cx + sx * k, yBand, cz, col, 'metallic_forged');
        setMat(g, cx, yBand, cz + sz * k, col, 'metallic_forged');
      }
    }
  }

  // Front brass clasp escutcheon & keyhole plate (z = z1 + 1, x = 27..32)
  for (let y = 5; y <= 10; y++) {
    for (let x = 27; x <= 32; x++) {
      const isEdge = x === 27 || x === 32 || y === 5 || y === 10;
      const isKeyhole = (x === 29 || x === 30) && (y === 7 || y === 8);
      if (isKeyhole) {
        setMat(g, x, y, z1 + 1, PAL.brassDeep, 'metallic_forged');
      } else {
        setMat(g, x, y, z1 + 1, isEdge ? PAL.brassGleam : PAL.brassMid, 'metallic_forged');
      }
    }
  }

  // Rear twin brass barrel hinges (z = z0 - 1, y = 9..11)
  for (const hx of [14, 15, 16, 17, 42, 43, 44, 45]) {
    setMat(g, hx, 9, z0 - 1, PAL.brassDeep, 'metallic_forged');
    setMat(g, hx, 10, z0 - 1, PAL.brassGleam, 'metallic_forged');
    setMat(g, hx, 11, z0 - 1, PAL.brassMid, 'metallic_forged');
  }

  // Open hinged walnut lid leaning slightly back at ~102 deg from rear hinge (y = 10..34)
  for (let s = 0; s <= 24; s++) {
    const ly = 10 + s;
    const lzBack = Math.round(z0 - s * 0.22);
    for (let x = x0; x <= x1; x++) {
      const isFrame = x <= x0 + 2 || x >= x1 - 2 || s <= 2 || s >= 22;
      const isOuterBrassRim = x === x0 || x === x1 || s === 24 || s === 23;
      // Outer walnut lid backplate with forged-brass perimeter edge trim
      setMat(g, x, ly, lzBack - 1, isOuterBrassRim ? PAL.brassBright : isFrame ? PAL.walnutLight : PAL.walnutMid, isOuterBrassRim ? 'metallic_forged' : 'wood_walnut');
      setMat(g, x, ly, lzBack, isOuterBrassRim ? PAL.brassGleam : isFrame ? PAL.walnutLight : PAL.walnutMid, isOuterBrassRim ? 'metallic_forged' : 'wood_walnut');
      // Inner recessed lid frame & burgundy inlay
      if (isFrame) {
        setMat(g, x, ly, lzBack + 1, isOuterBrassRim ? PAL.brassGleam : PAL.walnutLight, isOuterBrassRim ? 'metallic_forged' : 'wood_walnut');
        setMat(g, x, ly, lzBack + 2, s >= 23 ? PAL.brassBright : PAL.walnutMid, s >= 23 ? 'metallic_forged' : 'wood_walnut');
      } else {
        setMat(g, x, ly, lzBack + 1, PAL.trayBurgundy, 'cloth_velvet');
      }
    }
  }

  // Inlaid brass honeycomb-and-crest emblem centered on the inside of the open lid
  const emX = 30;
  const emS = 12;
  for (let ds = -6; ds <= 6; ds++) {
    for (let dx = -7; dx <= 7; dx++) {
      const dHex = Math.max(Math.abs(dx), Math.abs(ds) * 0.9 + Math.abs(dx) * 0.45);
      const isOuterHex = dHex >= 5.2 && dHex <= 6.4;
      const isInnerHex = dHex >= 2.2 && dHex <= 3.1;
      const isCenter = Math.abs(dx) <= 1 && Math.abs(ds) <= 1;
      if (!isOuterHex && !isInnerHex && !isCenter) continue;
      const ly = 10 + emS + ds;
      const lz = Math.round(z0 - (emS + ds) * 0.22) + 2;
      const col = isCenter ? PAL.brassGleam : isOuterHex ? PAL.brassBright : PAL.brassMid;
      setMat(g, emX + dx, ly, lz, col, 'metallic_forged');
    }
  }
}

/**
 * Left bay: Turned-rosewood & engraved brass wax seal stamp standing upright,
 * plus a spare miniature engraved brass seal head resting beside it.
 */
function buildWaxSealStamp(g) {
  const sx = 14;
  const sz = 23;

  // Heavy circular engraved brass seal die & stepped collar (y = 3..9)
  for (let y = 3; y <= 9; y++) {
    const r = y <= 5 ? 4.4 : y === 6 ? 3.8 : y === 7 ? 2.6 : 2.1;
    for (let dx = -5; dx <= 5; dx++) {
      for (let dz = -5; dz <= 5; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        const isRim = d > r - 1.0;
        const col = y === 5 || y === 8
          ? PAL.brassGleam
          : isRim
            ? PAL.brassBright
            : PAL.brassMid;
        setMat(g, sx + dx, y, sz + dz, col, 'metallic_forged');
      }
    }
  }

  // Hourglass-turned rosewood lathe handle (y = 10..24)
  for (let y = 10; y <= 24; y++) {
    const t = (y - 10) / 14;
    // Classic lathe profile: narrow waist, plump upper bulb, tapered finial
    const r = 1.6 + Math.sin(t * Math.PI * 1.15) * 1.9 + (t < 0.2 ? 0.4 : 0) - (t > 0.85 ? (t - 0.85) * 9 : 0);
    const rr = Math.max(0.9, r);
    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = -4; dz <= 4; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > rr) continue;
        const isBeadRing = y === 12 || y === 22;
        if (isBeadRing) {
          setMat(g, sx + dx, y, sz + dz, PAL.brassBright, 'metallic_forged');
        } else {
          const col = dx + dz > 1 ? PAL.rosewoodMid : PAL.rosewoodDark;
          setMat(g, sx + dx, y, sz + dz, col, 'wood_rosewood');
        }
      }
    }
  }
  // Brass pommel finial cap (y = 25..26)
  setMat(g, sx, 25, sz, PAL.brassGleam, 'metallic_forged');
  setMat(g, sx + 1, 25, sz, PAL.brassMid, 'metallic_forged');
  setMat(g, sx - 1, 25, sz, PAL.brassMid, 'metallic_forged');
  setMat(g, sx, 25, sz + 1, PAL.brassMid, 'metallic_forged');
  setMat(g, sx, 25, sz - 1, PAL.brassMid, 'metallic_forged');
  setMat(g, sx, 26, sz, PAL.brassGleam, 'metallic_forged');

  // Spare circular engraved brass seal head resting in front-left corner (x = 14, z = 33, y = 3..6)
  for (let y = 3; y <= 6; y++) {
    const r = y <= 4 ? 3.2 : 1.5;
    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = -4; dz <= 4; dz++) {
        if (Math.hypot(dx, dz) > r) continue;
        const col = y === 4 && Math.hypot(dx, dz) > 2.2 ? PAL.brassGleam : PAL.brassMid;
        setMat(g, 14 + dx, y, 33 + dz, col, 'metallic_forged');
      }
    }
  }
}

/**
 * Center bay: Four beveled sealing wax sticks (two crimson, two translucent golden-amber beeswax)
 * plus two finished embossed round wax seal medallions in the front sub-tray.
 */
function buildBeeswaxSticksAndMedallions(g) {
  const sticks = [
    { x0: 24, x1: 26, kind: 'crimson' },
    { x0: 28, x1: 30, kind: 'crimson' },
    { x0: 32, x1: 34, kind: 'amber' },
    { x0: 35, x1: 37, kind: 'amber' },
  ];

  for (const st of sticks) {
    for (let z = 15; z <= 27; z++) {
      for (let x = st.x0; x <= st.x1; x++) {
        for (let y = 3; y <= 6; y++) {
          // Bevel top long edges for realistic molded wax bar profile
          if (y === 6 && (x === st.x0 || x === st.x1) && st.x1 - st.x0 >= 2) continue;
          const isGroove = y === 6 && (z === 19 || z === 23);
          if (st.kind === 'crimson') {
            const col = isGroove
              ? PAL.waxCrimsonDark
              : y === 6
                ? PAL.waxCrimsonBright
                : y === 3
                  ? PAL.waxCrimsonDark
                  : PAL.waxCrimsonMid;
            setMat(g, x, y, z, col, 'wax_seal');
          } else {
            const col = y >= 5 ? PAL.amberWaxBright : PAL.amberWaxMid;
            setMat(g, x, y, z, col, 'translucent_crystal');
          }
        }
      }
    }
  }

  // Two finished round embossed wax seal medallions in front center compartment (z = 31..36)
  const seals = [
    { cx: 27, cz: 33, kind: 'crimson' },
    { cx: 34, cz: 34, kind: 'amber' },
  ];
  for (const s of seals) {
    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -3; dz <= 3; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > 3.1) continue;
        const isRim = d >= 2.1;
        const isCrest = Math.abs(dx) <= 1 && Math.abs(dz) <= 1 && (dx === 0 || dz === 0);
        const h = isRim || isCrest ? 5 : 4;
        for (let y = 3; y <= h; y++) {
          if (s.kind === 'crimson') {
            const col = isCrest && y === 5 ? PAL.brassGleam : isRim ? PAL.waxCrimsonBright : PAL.waxCrimsonMid;
            const mat = isCrest && y === 5 ? 'metallic_forged' : 'wax_seal';
            setMat(g, s.cx + dx, y, s.cz + dz, col, mat);
          } else {
            const col = y === 5 ? PAL.amberWaxBright : PAL.amberWaxMid;
            setMat(g, s.cx + dx, y, s.cz + dz, col, 'translucent_crystal');
          }
        }
      }
    }
  }
}

/**
 * Right bay: Openwork forged-brass miniature candle warmer with four arched ventilation windows
 * carved via g.clear(), housing a glowing beeswax tea-candle (emissive_rune),
 * topped with a brass wax-melting spoon filled with molten crimson-gold wax.
 */
function buildCandleWarmerAndSpoon(g) {
  const wx = 46;
  const wz = 22;

  // Cylindrical forged-brass candle warmer body (y = 3..15)
  for (let y = 3; y <= 15; y++) {
    const rOut = y === 3 || y === 15 ? 5.6 : 5.0;
    const rIn = 3.6;
    for (let dx = -6; dx <= 6; dx++) {
      for (let dz = -6; dz <= 6; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > rOut) continue;
        if (y === 3) {
          // Solid warmer floor plate
          setMat(g, wx + dx, y, wz + dz, PAL.brassDeep, 'metallic_forged');
        } else if (d >= rIn) {
          const isRim = y === 4 || y === 14 || y === 15;
          const col = y === 15 ? PAL.brassGleam : isRim ? PAL.brassBright : PAL.brassMid;
          setMat(g, wx + dx, y, wz + dz, col, 'metallic_forged');
        } else {
          // Hollow interior chamber
          clearAt(g, wx + dx, y, wz + dz);
        }
      }
    }
  }

  // Carve four arched openwork ventilation windows around the warmer sides via g.clear()
  for (let y = 5; y <= 12; y++) {
    const archHalfW = y <= 10 ? 2 : 1;
    for (let k = -archHalfW; k <= archHalfW; k++) {
      // +Z and -Z windows
      for (let zOff = 3; zOff <= 6; zOff++) {
        clearAt(g, wx + k, y, wz + zOff);
        clearAt(g, wx + k, y, wz - zOff);
      }
      // +X and -X windows
      for (let xOff = 3; xOff <= 6; xOff++) {
        clearAt(g, wx + xOff, y, wz + k);
        clearAt(g, wx - xOff, y, wz + k);
      }
    }
  }

  // Cream beeswax tea-candle resting inside the hollow warmer chamber (y = 4..7)
  for (let y = 4; y <= 7; y++) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (Math.hypot(dx, dz) > 2.3) continue;
        setMat(g, wx + dx, y, wz + dz, y === 4 ? PAL.brassMid : PAL.candleCream, y === 4 ? 'metallic_forged' : 'wax_seal');
      }
    }
  }
  // Glowing warm candle flame visible through the arched vents (y = 8..11)
  setMat(g, wx, 8, wz, PAL.flameOrange, 'emissive_rune');
  setMat(g, wx, 9, wz, PAL.flameGold, 'emissive_rune');
  setMat(g, wx + 1, 9, wz, PAL.flameOrange, 'emissive_rune');
  setMat(g, wx - 1, 9, wz, PAL.flameOrange, 'emissive_rune');
  setMat(g, wx, 9, wz + 1, PAL.flameOrange, 'emissive_rune');
  setMat(g, wx, 9, wz - 1, PAL.flameOrange, 'emissive_rune');
  setMat(g, wx, 10, wz, PAL.flameCore, 'emissive_rune');
  setMat(g, wx, 11, wz, PAL.flameGold, 'emissive_rune');

  // Brass wax-melting spoon resting atop the warmer rim (y = 15..18)
  for (let y = 15; y <= 18; y++) {
    const r = y === 15 ? 2.8 : y === 16 ? 3.8 : 4.2;
    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = -4; dz <= 4; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        if (y >= 17 && d < r - 1.1) {
          // Hollow spoon ladle bowl filled with shimmering molten crimson-gold wax at y=17, clear air above
          if (y === 17) {
            const col = d < 1.3 ? PAL.flameGold : PAL.waxCrimsonBright;
            const mat = d < 1.3 ? 'emissive_rune' : 'wax_seal';
            setMat(g, wx + dx, y, wz + dz, col, mat);
          } else {
            clearAt(g, wx + dx, y, wz + dz);
          }
        } else {
          const col = y === 18 ? PAL.brassGleam : PAL.brassBright;
          setMat(g, wx + dx, y, wz + dz, col, 'metallic_forged');
        }
      }
    }
  }
  // Pouring lip spout on -X side of spoon bowl
  setMat(g, wx - 5, 17, wz, PAL.brassBright, 'metallic_forged');
  setMat(g, wx - 5, 18, wz, PAL.brassGleam, 'metallic_forged');

  // Slender brass spoon neck & turned walnut handle extending forward (+Z) cleanly over the tray
  for (let z = wz + 4; z <= 37; z++) {
    const t = (z - (wz + 4)) / (37 - (wz + 4));
    const hy = Math.round(17 + t * 2.2);
    if (z <= wz + 8) {
      // Brass neck
      setMat(g, wx, hy, z, PAL.brassGleam, 'metallic_forged');
      setMat(g, wx, hy - 1, z, PAL.brassMid, 'metallic_forged');
    } else {
      // Turned dark walnut grip with brass end-cap
      const isCap = z >= 36;
      const col = isCap ? PAL.brassGleam : z % 3 === 0 ? PAL.walnutLight : PAL.walnutMid;
      const mat = isCap ? 'metallic_forged' : 'wood_walnut';
      setMat(g, wx, hy, z, col, mat);
      setMat(g, wx + 1, hy, z, isCap ? PAL.brassMid : PAL.walnutDark, mat);
      setMat(g, wx - 1, hy, z, isCap ? PAL.brassMid : PAL.walnutDark, mat);
      setMat(g, wx, hy - 1, z, isCap ? PAL.brassDeep : PAL.walnutDeep, mat);
    }
  }
}

/**
 * Dual-signature build entry point.
 */
export function build(idOrCtx = {}, maybeCtx) {
  const isStr = typeof idOrCtx === 'string';
  const resolvedId = isStr && idOrCtx.trim() ? idOrCtx : entryId;
  const ctx = (isStr ? maybeCtx : idOrCtx) || {};
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  buildWalnutDovetailBox(g);
  buildWaxSealStamp(g);
  buildBeeswaxSticksAndMedallions(g);
  buildCandleWarmerAndSpoon(g);

  g.pruneFloatingVoxels({ policy: 'ground' });
  typeof ctx.inspectGrid === "function" && ctx.inspectGrid(g, 'root');

  return finish(resolvedId, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  name: '蜂蜡火漆印章盒组',
  nameEn: 'Beeswax Seal Stamp Kit',
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
});
