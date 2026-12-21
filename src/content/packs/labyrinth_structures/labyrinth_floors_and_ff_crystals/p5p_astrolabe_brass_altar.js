/**
 * @file src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/p5p_astrolabe_brass_altar.js
 * Phase 5 Wave P5A01 Craft - c6_lab_astrolabe_brass_altar (星盘黄铜祭坛 / Astrolabe Brass Altar).
 * Hard-surface micro-voxel ceremonial labyrinth observatory altar sculpted at 0.02m (1/50m) grain:
 * stepped octagonal carved dark basalt stone plinth with 4 glowing star-pin corner bollards,
 * fluted pedestal column with cardinal rune channels, inlaid midnight-lapis celestial star-chart
 * tabletop dial, four openwork arched forged-brass support pillars (`metallic_forged`), multi-layer
 * concentric graduated brass/bronze/gilt armillary rings with slow Y-axis rotation (`kineticParts`),
 * and a radiant faceted amber-gold astral star-core (`translucent_crystal` + `emissive_rune`).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_lab_astrolabe_brass_altar';
export const id = entryId;

const VS = 0.02; // 1/50m per voxel
const DIM_X = 62;
const DIM_Y = 98;
const DIM_Z = 62;

const CX = 31;
const CZ = 31;

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'astrolabe_armillary_rings',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speedRadPerSec: 0.22,
    pivot: Object.freeze([0, 1.44, 0]),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'relic',
  style: 'labyrinth_astrolabe',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'calibrate_astrolabe_front',
      role: 'set_star_pins',
      actionId: 'calibrate_astrolabe_seal',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 1.12 }),
        facingDeg: 180,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0.88, z: 0.56 }),
        facingDeg: 180,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 1.24 }),
        facingDeg: 0,
      }),
    }),
  ]),
});

const SIZE_M = Object.freeze([1.14, 1.94, 1.14]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['labyrinth', 'mana_crystal', 'brass_astrolabe', 'star_seal', 'altar']),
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
    ]),
  }),
});

const PAL = Object.freeze({
  // Carved dark basalt & slate stone plinth
  basaltDeep: 0x1f232e,
  basaltMid: 0x313747,
  slateMid: 0x4d566b,
  slateLight: 0x6d7891,

  // Inlaid midnight-lapis star-chart dial stone
  lapisDeep: 0x1b2b4a,
  lapisMid: 0x2a4575,

  // Forged bronze, copper & graduated gilt brass (metallic_forged)
  bronzeDark: 0x5e4219,
  bronzeMid: 0x8c6428,
  copperWarm: 0xa85e32,
  brassMid: 0xc29238,
  brassBright: 0xe3b854,
  giltBright: 0xf7d87c,

  // Radiant amber-gold astral core (translucent_crystal + emissive_rune)
  amberDeep: 0xc96a0a,
  amberMid: 0xf59e0b,
  amberGlow: 0xfde047,
  starWhite: 0xfff9db,

  // Celestial cyan star-pin runes & constellation pips (emissive_rune)
  cyanDeep: 0x0284c7,
  cyanRune: 0x38bdf8,
  cyanGlow: 0xbae6fd,
});

function octDist(dx, dz) {
  return Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
}

function paintOctagonSlab(g, y0, y1, r, colorFn, mat = 1) {
  const ri = Math.ceil(r);
  for (let y = y0; y <= y1; y += 1) {
    for (let dz = -ri; dz <= ri; dz += 1) {
      for (let dx = -ri; dx <= ri; dx += 1) {
        const d = octDist(dx, dz);
        if (d > r) continue;
        const col = typeof colorFn === 'function' ? colorFn(dx, y, dz, d) : colorFn;
        g.set(CX + dx, y, CZ + dz, col, mat);
      }
    }
  }
}

function paintBrush(g, fx, fy, fz, rad, color, mat = 1) {
  const r = Math.ceil(rad);
  const r2 = rad * rad;
  for (let dy = -r; dy <= r; dy += 1) {
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (dx * dx + dy * dy + dz * dz > r2) continue;
        const x = Math.round(fx) + dx;
        const y = Math.round(fy) + dy;
        const z = Math.round(fz) + dz;
        if (g.inBounds(x, y, z)) {
          g.set(x, y, z, color, mat);
        }
      }
    }
  }
}

function sweepArc(g, pts, rStart, rEnd, colorFn, mat = 'metallic_forged', steps = 36) {
  for (let s = 0; s <= steps; s += 1) {
    const u = s / steps;
    const segF = u * (pts.length - 1);
    const i0 = Math.min(pts.length - 2, Math.floor(segF));
    const f = segF - i0;
    const x = pts[i0][0] * (1 - f) + pts[i0 + 1][0] * f;
    const y = pts[i0][1] * (1 - f) + pts[i0 + 1][1] * f;
    const z = pts[i0][2] * (1 - f) + pts[i0 + 1][2] * f;
    const rad = rStart * (1 - u) + rEnd * u;
    const col = typeof colorFn === 'function' ? colorFn(s, u) : colorFn;
    paintBrush(g, x, y, z, rad, col, mat);
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  // =========================================================================
  // 1. STEPPED OCTAGONAL CARVED BASALT STONE PLINTH (y = 0..12, minY = 0)
  // =========================================================================
  // Tier 1: Wide grounded dark basalt step (y = 0..4, r = 28)
  paintOctagonSlab(g, 0, 4, 28, (dx, y, dz, d) => {
    if (y === 4 && d > 26.2) return PAL.slateLight;
    if (y === 0) return PAL.basaltDeep;
    return ((Math.abs(dx) + Math.abs(dz) + y) % 5 === 0) ? PAL.basaltDeep : PAL.basaltMid;
  }, 1);
  // Hammered bronze step inlay trim at y = 4 outer rim
  for (let dz = -28; dz <= 28; dz += 1) {
    for (let dx = -28; dx <= 28; dx += 1) {
      const d = octDist(dx, dz);
      if (d >= 26.8 && d <= 28.0) {
        g.set(CX + dx, 4, CZ + dz, ((dx + dz) & 1) === 0 ? PAL.brassMid : PAL.bronzeMid, 'metallic_forged');
      }
    }
  }

  // Tier 2: Recessed carved slate dais (y = 5..10, r = 23)
  paintOctagonSlab(g, 5, 10, 23, (dx, y, dz, d) => {
    if (y === 10 && d > 21.5) return PAL.slateLight;
    if (y === 5) return PAL.basaltDeep;
    return ((Math.floor(dx / 3) + Math.floor(dz / 3) + y) & 1) === 0 ? PAL.slateMid : PAL.basaltMid;
  }, 1);

  // Tier 3: Base collar molding (y = 11..13, r = 18.5)
  paintOctagonSlab(g, 11, 13, 18.5, (dx, y, dz, d) => {
    if (y === 13 && d > 17.2) return PAL.brassMid;
    return d > 16.5 ? PAL.slateLight : PAL.basaltMid;
  }, 1);

  // 4 Corner Star-Pin Calibration Bollards seated on Tier 1/2 (diagonal corners)
  const bollardOffsets = [
    [-18, -18],
    [18, -18],
    [-18, 18],
    [18, 18],
  ];
  for (const [bx, bz] of bollardOffsets) {
    const px = CX + bx;
    const pz = CZ + bz;
    // Carved stone bollard shaft (y = 5..16)
    g.box(px - 3, 5, pz - 3, px + 3, 14, pz + 3, PAL.slateMid, 1);
    g.box(px - 2, 5, pz - 2, px + 2, 16, pz + 2, PAL.basaltMid, 1);
    // Corner chamfer relief
    g.clear(px - 3, 14, pz - 3);
    g.clear(px + 3, 14, pz - 3);
    g.clear(px - 3, 14, pz + 3);
    g.clear(px + 3, 14, pz + 3);
    // Forged brass calibration pin socket (y = 16..20)
    g.box(px - 2, 16, pz - 2, px + 2, 19, pz + 2, PAL.brassMid, 'metallic_forged');
    g.box(px - 1, 19, pz - 1, px + 1, 20, pz + 1, PAL.giltBright, 'metallic_forged');
    // Glowing celestial-cyan star-lock pin crystal (y = 21..24)
    g.box(px - 1, 21, pz - 1, px + 1, 22, pz + 1, PAL.cyanDeep, 'translucent_crystal');
    g.set(px, 22, pz, PAL.cyanRune, 'emissive_rune');
    g.set(px, 23, pz, PAL.cyanGlow, 'emissive_rune');
    // Brass conduit rib connecting bollard inward to Tier 2 dais
    const sx = bx > 0 ? -1 : 1;
    const sz = bz > 0 ? -1 : 1;
    for (let step = 0; step <= 6; step += 1) {
      g.box(px + sx * step - 1, 10, pz + sz * step - 1, px + sx * step + 1, 11, pz + sz * step + 1, PAL.bronzeMid, 'metallic_forged');
    }
  }

  // =========================================================================
  // 2. FLUTED OCTAGONAL PEDESTAL COLUMN WITH CARDINAL RUNE CHANNELS (y = 14..37)
  // =========================================================================
  for (let y = 14; y <= 37; y += 1) {
    const isBronzeBand = y === 17 || y === 26 || y === 35;
    const r = isBronzeBand ? 15.8 : 14.5;
    const ri = Math.ceil(r);
    for (let dz = -ri; dz <= ri; dz += 1) {
      for (let dx = -ri; dx <= ri; dx += 1) {
        const d = octDist(dx, dz);
        if (d > r) continue;
        if (isBronzeBand) {
          const isHighlight = d > 14.6;
          g.set(CX + dx, y, CZ + dz, isHighlight ? PAL.brassBright : PAL.bronzeMid, 'metallic_forged');
          continue;
        }
        // Carve recessed vertical stone flutes around the column exterior
        const onOuter = d > 13.4;
        const isFluteGroove = onOuter && ((Math.abs(dx) % 4 === 2 && Math.abs(dz) > 12) || (Math.abs(dz) % 4 === 2 && Math.abs(dx) > 12));
        if (isFluteGroove) continue;
        // Cardinal recessed glowing amber rune channels on N/S/E/W faces
        const onCardinal = onOuter && ((Math.abs(dx) <= 1 && Math.abs(dz) >= 13) || (Math.abs(dz) <= 1 && Math.abs(dx) >= 13));
        if (onCardinal && y >= 19 && y <= 33) {
          const isCore = (dx === 0 || dz === 0) && (y % 2 === 1);
          g.set(CX + dx, y, CZ + dz, isCore ? PAL.amberGlow : PAL.amberMid, 'emissive_rune');
          continue;
        }
        const col = onOuter
          ? (((dx + dz + y) & 1) === 0 ? PAL.slateMid : PAL.basaltMid)
          : PAL.basaltDeep;
        g.set(CX + dx, y, CZ + dz, col, 1);
      }
    }
  }

  // =========================================================================
  // 3. FLARED STONE CAPITAL & ENGRAVED CELESTIAL STAR-CHART TABLETOP (y = 38..44)
  // =========================================================================
  const capitalR = [16.5, 18.5, 20.5, 22.0, 23.5, 24.5, 24.5];
  for (let i = 0; i < capitalR.length; i += 1) {
    const y = 38 + i;
    const r = capitalR[i];
    const ri = Math.ceil(r);
    for (let dz = -ri; dz <= ri; dz += 1) {
      for (let dx = -ri; dx <= ri; dx += 1) {
        const d = octDist(dx, dz);
        if (d > r) continue;
        if (y === 44) {
          // Tabletop surface: outer hammered brass rim + inlaid midnight-lapis star-chart dial
          const euclid = Math.hypot(dx, dz);
          if (d >= 22.2) {
            const isStud = (Math.abs(dx) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1);
            g.set(CX + dx, y, CZ + dz, isStud ? PAL.giltBright : PAL.brassMid, 'metallic_forged');
          } else if (Math.abs(euclid - 19.5) < 0.75 || Math.abs(euclid - 13.0) < 0.75 || Math.abs(euclid - 7.0) < 0.75) {
            // Concentric graduated brass star-chart circles
            g.set(CX + dx, y, CZ + dz, PAL.brassBright, 'metallic_forged');
          } else if (
            euclid <= 19.5 &&
            (Math.abs(dx) === 0 || Math.abs(dz) === 0 || Math.abs(Math.abs(dx) - Math.abs(dz)) === 0)
          ) {
            // 8-point compass & zodiac alignment rays
            const isNode = Math.abs(euclid - 16.0) < 1.1 || Math.abs(euclid - 10.0) < 1.0;
            g.set(CX + dx, y, CZ + dz, isNode ? PAL.amberGlow : PAL.brassMid, isNode ? 'emissive_rune' : 'metallic_forged');
          } else {
            // Midnight-lapis star-chart stone field with scattered cyan star pips
            const isStarPip = euclid > 4 && euclid < 19 && (((dx * 7 + dz * 13) & 31) === 0);
            if (isStarPip) {
              g.set(CX + dx, y, CZ + dz, PAL.cyanRune, 'emissive_rune');
            } else {
              g.set(CX + dx, y, CZ + dz, ((dx + dz) & 1) === 0 ? PAL.lapisMid : PAL.lapisDeep, 1);
            }
          }
        } else if (y === 43 && d > 22.8) {
          g.set(CX + dx, y, CZ + dz, PAL.bronzeMid, 'metallic_forged');
        } else {
          const isDentil = y === 41 && d > 20.8 && (((dx + dz) & 1) === 0);
          g.set(CX + dx, y, CZ + dz, isDentil ? PAL.slateLight : (d > r - 1.5 ? PAL.slateMid : PAL.basaltMid), 1);
        }
      }
    }
  }

  // =========================================================================
  // 4. FOUR OPENWORK ARCHED FORGED-BRASS SUPPORT PILLARS (y = 44..72)
  // =========================================================================
  const CY = 72; // Center of the armillary sphere (1.44m)
  const HORIZON_R = 20.5;
  const diagAngles = [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75];
  for (const ang of diagAngles) {
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    // Seated forged-brass plinth shoe on tabletop corner
    const footX = Math.round(CX + ca * 19.5);
    const footZ = Math.round(CZ + sa * 19.5);
    g.box(footX - 2, 44, footZ - 2, footX + 2, 47, footZ + 2, PAL.bronzeMid, 'metallic_forged');
    g.box(footX - 1, 47, footZ - 1, footX + 1, 48, footZ + 1, PAL.brassBright, 'metallic_forged');

    // Outer sweeping arched brass buttress rising from tabletop to equatorial horizon ring
    sweepArc(
      g,
      [
        [CX + ca * 19.5, 46, CZ + sa * 19.5],
        [CX + ca * 22.8, 54, CZ + sa * 22.8],
        [CX + ca * 23.2, 63, CZ + sa * 23.2],
        [CX + ca * HORIZON_R, CY, CZ + sa * HORIZON_R],
      ],
      1.6,
      1.45,
      (s) => (s % 4 === 0 ? PAL.giltBright : (s % 2 === 0 ? PAL.brassBright : PAL.brassMid)),
      'metallic_forged',
      30
    );

    // Inner filigree tension rib forming an openwork pointed arch under the sphere
    sweepArc(
      g,
      [
        [CX + ca * 13.5, 45, CZ + sa * 13.5],
        [CX + ca * 17.5, 55, CZ + sa * 17.5],
        [CX + ca * 21.8, 63, CZ + sa * 21.8],
      ],
      1.15,
      1.05,
      (s) => (s % 3 === 0 ? PAL.brassMid : PAL.bronzeMid),
      'metallic_forged',
      22
    );
  }

  // Central bronze & brass meridian pedestal spindle from tabletop to lower ring (y = 44..54)
  for (let y = 44; y <= 54; y += 1) {
    const rad = y <= 46 ? 4.2 : (y <= 49 ? 2.6 : 2.0);
    const ri = Math.ceil(rad);
    for (let dz = -ri; dz <= ri; dz += 1) {
      for (let dx = -ri; dx <= ri; dx += 1) {
        if (dx * dx + dz * dz > rad * rad) continue;
        const col = y === 46 || y === 50 ? PAL.giltBright : ((dx + dz) >= 0 ? PAL.brassMid : PAL.bronzeMid);
        g.set(CX + dx, y, CZ + dz, col, 'metallic_forged');
      }
    }
  }

  // =========================================================================
  // 5. MULTI-LAYER CONCENTRIC OPENWORK BRASS ARMILLARY RINGS (CY = 72)
  // =========================================================================
  // 5A. Horizontal Graduated Equatorial Horizon Ring (r = 20.5, y = CY)
  for (let deg = 0; deg < 360; deg += 3) {
    const th = (deg * Math.PI) / 180;
    const rx = CX + HORIZON_R * Math.cos(th);
    const rz = CZ + HORIZON_R * Math.sin(th);
    const isTick = deg % 15 === 0;
    const isCardinal = deg % 90 === 0;
    const col = isCardinal ? PAL.giltBright : (isTick ? PAL.brassBright : PAL.brassMid);
    paintBrush(g, rx, CY, rz, isCardinal ? 1.7 : 1.35, col, 'metallic_forged');
    if (isCardinal) {
      // Cardinal star-pointer finial protruding slightly outward
      paintBrush(g, CX + (HORIZON_R + 2.2) * Math.cos(th), CY, CZ + (HORIZON_R + 2.2) * Math.sin(th), 1.0, PAL.giltBright, 'metallic_forged');
    }
  }

  // 5B. Outer Vertical Meridian Ring (XY plane, r = 19.5)
  for (let deg = 0; deg < 360; deg += 3) {
    const th = (deg * Math.PI) / 180;
    const rx = CX + 19.5 * Math.cos(th);
    const ry = CY + 19.5 * Math.sin(th);
    const isTick = deg % 15 === 0;
    const col = isTick ? PAL.giltBright : PAL.bronzeMid;
    paintBrush(g, rx, ry, CZ, 1.35, col, 'metallic_forged');
  }

  // 5C. Tilted Ecliptic Zodiac Ring (r = 15.8, warm copper & gilt with glowing zodiac pips)
  const tilt1 = 0.52; // ~30 deg
  const ct1 = Math.cos(tilt1);
  const st1 = Math.sin(tilt1);
  for (let deg = 0; deg < 360; deg += 4) {
    const th = (deg * Math.PI) / 180;
    const ux = 15.8 * Math.cos(th);
    const uz = 15.8 * Math.sin(th);
    const ry = CY + uz * st1;
    const rz = CZ + uz * ct1;
    const isZodiac = deg % 45 === 0;
    paintBrush(g, CX + ux, ry, rz, isZodiac ? 1.4 : 1.15, isZodiac ? PAL.giltBright : PAL.copperWarm, 'metallic_forged');
    if (isZodiac) {
      g.set(Math.round(CX + ux), Math.round(ry), Math.round(rz), PAL.amberGlow, 'emissive_rune');
    }
  }

  // 5D. Inner Counter-Tilted Solstice Ring (r = 12.2, bright gilt)
  const tilt2 = -0.68; // ~-39 deg
  const ct2 = Math.cos(tilt2);
  const st2 = Math.sin(tilt2);
  for (let deg = 0; deg < 360; deg += 4) {
    const th = (deg * Math.PI) / 180;
    const uy = 12.2 * Math.cos(th);
    const ux0 = 12.2 * Math.sin(th);
    const rx = CX + ux0 * ct2;
    const rz = CZ + ux0 * st2;
    const col = (deg % 30 === 0) ? PAL.giltBright : PAL.brassBright;
    paintBrush(g, rx, CY + uy, rz, 1.1, col, 'metallic_forged');
  }

  // Polar Meridian Axle (y = 52..93) & Equatorial Cross-Axle (x = CX - 19..CX + 19)
  // Ensures every concentric ring & the central star-core are 100% solidly anchored
  g.box(CX - 1, 52, CZ - 1, CX + 1, 93, CZ + 1, PAL.brassMid, 'metallic_forged');
  for (let y = 54; y <= 92; y += 6) {
    g.set(CX, y, CZ - 1, PAL.giltBright, 'metallic_forged');
    g.set(CX, y, CZ + 1, PAL.giltBright, 'metallic_forged');
  }
  g.box(CX - 19, CY, CZ, CX + 19, CY, CZ, PAL.brassBright, 'metallic_forged');
  g.box(CX, CY, CZ - 19, CX, CY, CZ + 19, PAL.bronzeMid, 'metallic_forged');

  // Top Celestial Sunburst Finial atop the Meridian Ring (y = 92..96)
  g.box(CX - 2, 92, CZ - 2, CX + 2, 93, CZ + 2, PAL.brassBright, 'metallic_forged');
  g.box(CX - 1, 94, CZ - 1, CX + 1, 95, CZ + 1, PAL.giltBright, 'metallic_forged');
  g.set(CX, 96, CZ, PAL.amberGlow, 'emissive_rune');

  // =========================================================================
  // 6. RADIANT FACETED AMBER-GOLD ASTRAL STAR-CORE (CY = 72)
  // =========================================================================
  for (let dy = -6; dy <= 6; dy += 1) {
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        // Bipyramidal octahedral crystal star-core
        const oct = Math.abs(dx) + Math.abs(dz) + Math.abs(dy) * 0.85;
        if (oct > 5.8) continue;
        if (oct <= 2.6) {
          g.set(CX + dx, CY + dy, CZ + dz, oct <= 1.3 ? PAL.starWhite : PAL.amberGlow, 'emissive_rune');
        } else if (dy === 0 && oct >= 4.4) {
          // Equatorial gilt crystal-cradle bezel
          g.set(CX + dx, CY + dy, CZ + dz, PAL.giltBright, 'metallic_forged');
        } else {
          const col = oct < 4.1 ? PAL.amberGlow : ((dx + dy + dz) & 1) === 0 ? PAL.amberMid : PAL.amberDeep;
          g.set(CX + dx, CY + dy, CZ + dz, col, 'translucent_crystal');
        }
      }
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  typeof ctx.inspectGrid === "function" && ctx.inspectGrid(g, 'root');
  const handle = finish(resolvedId, g, ctx, {
    atomicSpec,
    furnishingMeta,
    kineticParts,
    groundOffsetY: 0,
  });
  const armG = grid(6, 4, 6, VS);
  armG.box(1, 1, 1, 4, 2, 4, PAL.giltBright, 'metallic_forged');
  attachKineticNode(handle, 'astrolabe_armillary_rings', armG, [0, 1.44, 0], ctx?.lodLevel >= 1 ? 2 : 1, 'metallic_forged');
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  name: '星盘黄铜祭坛',
  nameEn: 'Astrolabe Brass Altar',
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
  kineticParts,
});

function attachKineticNode(handle, name, subGrid, pos, lodStep = 1, fallbackMat = 'brass') {
  const m = subGrid.meshWithBakedAO({
    lodStep,
    aoStrength: 0.72,
    heightGroundShade: 0,
    pivotOrigin: 'center',
  });
  const buffers = m.buffers.map((b) => ({
    ...b,
    name: b.materialKey || b.name || fallbackMat,
    materialKey: b.materialKey || fallbackMat,
  }));
  const child = {
    isObject3D: true,
    type: 'Group',
    name,
    position: { x: pos[0], y: pos[1], z: pos[2] },
    pivot: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    buffers,
    children: [],
  };
  if (handle?.object3D && Array.isArray(handle.object3D.children)) {
    handle.object3D.children.push(child);
  }
  let cv = 0;
  let cd = 0;
  for (const buf of buffers) {
    const p = buf?.positions;
    if (p && p.length > 0) { cv += Math.floor(p.length / 3); cd += 1; }
  }
  if (handle?.stats && Number.isFinite(handle.stats.vertexCount) && Number.isFinite(handle.stats.drawCalls)) {
    handle.stats = { ...handle.stats, vertexCount: handle.stats.vertexCount + cv, drawCalls: handle.stats.drawCalls + cd };
  }
  return handle;
}
