/**
 * @file src/content/packs/wardrobe/signature_relics_and_garments/p5r_twin_conch_gold_band.js
 * Phase 5 Wave P5A29 Craft - c9_sig_relic_twin_conch_gold_band (双螺赤金指环 / Twin Conch Gold Band).
 * High-precision hard-surface micro-voxel signature maritime relic sculpted at 1/200m (0.005m)
 * grain: open sea-blue lacquered scallop-ribbed jewelry presentation box with gilded corner feet,
 * front shell clasp, rear barrel hinge, and open hinged lid inlaid with a golden wave crest
 * (`metallic_forged`), hollowed interior (`g.clear()`) fitted with a slotted deep-teal cushion
 * cradling a tilted red-gold ring band (`g.clear()` hollow finger bore) carved with wave-scroll
 * relief along its shank, crowned by twin intertwined spiral conch shells clasping a lustrous
 * white pearl and pavé aquamarine crystal grains (`translucent_crystal` + `emissive_rune`),
 * grounded stably at y = 0, groundOffsetY = 0.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_sig_relic_twin_conch_gold_band';
export const id = entryId;

const VS = 1 / 200; // 0.005m per voxel
const DIM_X = 56;
const DIM_Y = 50;
const DIM_Z = 56;

const CX = 28;
const CZ = 29;

const SIZE_M = Object.freeze([0.205, 0.21, 0.22]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['signature_relic', 'gold_ring', 'twin_conch_band', 'maritime_jewel', 'portable']),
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
  category: 'signature_relic',
  style: 'maritime_gold_band',
  portable: true,
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_twin_conch_gold_band_inspect',
      kind: 'inspect',
      role: 'inspect_signature_relic',
      actionId: 'equip_or_inspect_relic',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.42 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0.105, z: 0.16 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.5 }),
        yawRad: Math.PI,
      }),
    }),
  ]),
});

const PAL = Object.freeze({
  // Sea-blue lacquered scallop-ribbed presentation box (glazed_ceramic)
  lacquerAbyss: 0x0c2238,
  lacquerDeep: 0x133859,
  lacquerBlue: 0x1d5482,
  lacquerHighlight: 0x3378ad,

  // Ring cushion & mother-of-pearl inner lid liner (cloth_velvet)
  cushionDeep: 0x0e2f3d,
  cushionTeal: 0x184e63,
  nacreCream: 0xf2ece1,

  // Red-gold / rose-gold band, twin spiral conches & gilded hardware (metallic_forged)
  goldDeep: 0x734419,
  redGoldDark: 0xa6582a,
  redGoldMid: 0xd97d3b,
  redGoldBright: 0xf2a65a,
  goldGleam: 0xffe099,

  // Lustrous white pearl centerpiece (pearl_nacre)
  pearlShadow: 0xc9d2de,
  pearlIvory: 0xeaf0f7,
  pearlLuster: 0xfcfdff,

  // Pave aquamarine sea-blue crystal accents (translucent_crystal)
  aquaDeep: 0x0284c7,
  aquaCrystal: 0x38bdf8,
  aquaGleam: 0xbae6fd,

  // Moonlit pearl nacre specular & aquamarine sparkle (emissive_rune)
  pearlSparkle: 0xfffbeb,
  aquaGlow: 0x7dd3fc,
});

function setMat(g, x, y, z, color, mat = 'ceramic') {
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

// Ring local coordinate frame: tilted ~30 deg backward so crown & pearl face viewer (+Z, +Y)
const RX = CX;
const RY = 22.5;
const RZ = CZ + 0.5;
const TILT = 0.52;
const CT = Math.cos(TILT);
const ST = Math.sin(TILT);

function ringToGrid(u, v, w) {
  return [
    RX + u,
    RY + v * CT + w * ST,
    RZ - v * ST + w * CT,
  ];
}

/**
 * Sea-blue lacquered scallop-ribbed jewelry box base (y = 0..14),
 * hollowed interior (g.clear()) with slotted deep-teal cushion, gilded feet & front shell clasp,
 * and open hinged scallop-domed lid leaning back at ~104 deg (y = 14..42).
 */
function buildLacquerShellBox(g) {
  // Four tiny gilded corner feet grounding the box at y = 0..1
  const feet = [
    [-14, -12],
    [14, -12],
    [-14, 12],
    [14, 12],
  ];
  for (const [fx, fz] of feet) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (Math.hypot(dx, dz) > 2.2) continue;
        setMat(g, CX + fx + dx, 0, CZ + fz + dz, PAL.goldDeep, 'metallic_forged');
        setMat(g, CX + fx + dx, 1, CZ + fz + dz, PAL.redGoldBright, 'metallic_forged');
      }
    }
  }

  // Scallop-fluted sea-blue lacquered ring box base carcass (y = 1..14)
  for (let y = 1; y <= 14; y++) {
    const t = (y - 1) / 13;
    const baseRx = 18.2 + Math.sin(t * Math.PI) * 1.4;
    const baseRz = 16.5 + Math.sin(t * Math.PI) * 1.2;

    for (let x = CX - 22; x <= CX + 22; x++) {
      for (let z = CZ - 20; z <= CZ + 20; z++) {
        const dx = x - CX;
        const dz = z - CZ;
        const ang = Math.atan2(dz, dx);
        // 12 sculpted scallop-shell flutes around the box perimeter
        const flute = 1.0 + 0.055 * Math.cos(ang * 12);
        const rx = baseRx * flute;
        const rz = baseRz * flute;
        const r2 = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (r2 > 1.0) continue;

        const isGildedTrim = (y === 2 || y === 14) && r2 > 0.78;
        if (isGildedTrim) {
          setMat(g, x, y, z, y === 14 ? PAL.goldGleam : PAL.redGoldMid, 'metallic_forged');
        } else {
          const isCrest = Math.cos(ang * 12) > 0.35;
          const col = y === 1
            ? PAL.lacquerAbyss
            : isCrest && r2 > 0.8
              ? PAL.lacquerHighlight
              : r2 > 0.85
                ? PAL.lacquerBlue
                : PAL.lacquerDeep;
          setMat(g, x, y, z, col, 'ceramic');
        }
      }
    }
  }

  // Hollow out the box interior cleanly via g.clear() (y = 6..14)
  for (let y = 6; y <= 14; y++) {
    for (let x = CX - 16; x <= CX + 16; x++) {
      for (let z = CZ - 14; z <= CZ + 14; z++) {
        const nx = (x - CX) / 15.2;
        const nz = (z - CZ) / 13.5;
        if (nx * nx + nz * nz <= 1.0) {
          clearAt(g, x, y, z);
        }
      }
    }
  }

  // Contoured deep-teal cushion pillow inside the box (y = 6..13) with carved central ring slot (g.clear())
  for (let y = 6; y <= 13; y++) {
    for (let x = CX - 15; x <= CX + 15; x++) {
      for (let z = CZ - 13; z <= CZ + 13; z++) {
        const nx = (x - CX) / 15.0;
        const nz = (z - CZ) / 13.2;
        const r2 = nx * nx + nz * nz;
        if (r2 > 1.0) continue;
        // Dome top of cushion gently toward center
        const maxY = 10.5 + (1 - r2) * 2.8;
        if (y > maxY) continue;
        const col = y >= maxY - 0.9 ? PAL.cushionTeal : PAL.cushionDeep;
        setMat(g, x, y, z, col, 'cloth');
      }
    }
  }
  // Carve ring-seating slot trough across the cushion center via g.clear()
  for (let y = 10; y <= 14; y++) {
    for (let dx = -10; dx <= 10; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        clearAt(g, CX + dx, y, CZ + dz);
      }
    }
  }

  // Front gilded scallop clasp button (z = CZ + 17..19, y = 11..15)
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      if (Math.abs(dx) + Math.abs(dy) > 4) continue;
      const isCenter = Math.abs(dx) <= 1 && dy === 0;
      setMat(g, CX + dx, 13 + dy, CZ + 18, isCenter ? PAL.goldGleam : PAL.redGoldBright, 'metallic_forged');
      setMat(g, CX + dx, 13 + dy, CZ + 17, PAL.redGoldDark, 'metallic_forged');
    }
  }

  // Rear forged-gold barrel hinge (z = CZ - 17, y = 13..15)
  for (let dx = -6; dx <= 6; dx++) {
    setMat(g, CX + dx, 13, CZ - 17, PAL.goldDeep, 'metallic_forged');
    setMat(g, CX + dx, 14, CZ - 17, dx % 2 === 0 ? PAL.goldGleam : PAL.redGoldMid, 'metallic_forged');
    setMat(g, CX + dx, 15, CZ - 17, PAL.redGoldBright, 'metallic_forged');
  }

  // Open hinged scallop-domed sea-blue lacquer lid leaning back at ~104 deg (s = 0..27)
  const lidZ0 = CZ - 16;
  const lidY0 = 14;
  for (let is = 0; is <= 54; is++) {
    const s = is * 0.5; // 0 = rear hinge bottom, 27 = top rim of open lid
    const ly = lidY0 + s;
    const lzBase = lidZ0 - s * 0.24;
    const ny = (s - 13.5) / 14.5;
    if (Math.abs(ny) > 1.0) continue;

    for (let dx = -19; dx <= 19; dx++) {
      const nx = dx / 18.2;
      const r2 = nx * nx + ny * ny;
      if (r2 > 1.0) continue;

      const ang = Math.atan2(ny, nx);
      const isRim = r2 > 0.82;
      const domeDepth = Math.round((1 - r2) * 3.2);

      // Outer fluted sea-blue lacquered dome shell
      const isFluteCrest = Math.cos(ang * 12) > 0.3;
      const outCol = isRim
        ? PAL.goldGleam
        : isFluteCrest
          ? PAL.lacquerHighlight
          : PAL.lacquerBlue;
      const outMat = isRim ? 'metallic_forged' : 'ceramic';
      setMat(g, CX + dx, ly, lzBase - 1 - domeDepth, outCol, outMat);
      setMat(g, CX + dx, ly, lzBase - domeDepth, isRim ? PAL.redGoldMid : PAL.lacquerDeep, outMat);

      // Inner mother-of-pearl lining & gilded wave-shell emblem facing forward (+Z)
      if (!isRim) {
        const r = Math.hypot(dx, s - 13.5);
        const isRingCrest = (r >= 6.5 && r <= 7.8) || (r <= 2.5);
        const isWaveRay = r > 2.5 && r < 6.5 && Math.abs(Math.sin(ang * 5)) > 0.85;
        if (isRingCrest || isWaveRay) {
          setMat(g, CX + dx, ly, lzBase + 1, PAL.goldGleam, 'metallic_forged');
        } else {
          setMat(g, CX + dx, ly, lzBase + 1, PAL.nacreCream, 'porcelain');
        }
      } else {
        setMat(g, CX + dx, ly, lzBase + 1, PAL.redGoldBright, 'metallic_forged');
      }
    }
  }
}

/**
 * Masterwork Twin-Conch Red-Gold Band (tilted ~30 deg):
 * - Hollow finger bore via g.clear()
 * - Carved wave-scroll relief along the entire outer red-gold hoop shank
 * - Twin counter-spiraling sculpted red-gold conch shells crowning 12 o'clock
 * - Central lustrous white pearl & pave aquamarine crystal grains
 */
function buildTwinConchGoldBand(g) {
  const R_OUT = 12.2;
  const R_IN = 8.4;

  // 1. Red-gold hoop band with carved wave-scroll relief and hollowed finger bore (g.clear())
  for (let iu = -28; iu <= 28; iu++) {
    const u = iu * 0.5;
    for (let iv = -28; iv <= 28; iv++) {
      const v = iv * 0.5;
      const r = Math.hypot(u, v);
      if (r > R_OUT + 1.2) continue;

      const ang = Math.atan2(v, u); // PI/2 = 12 o'clock crown
      // Shank widens gracefully near the upper shoulders approaching the twin conch crown
      const shoulderFactor = Math.max(0, Math.sin(ang));
      const bandHalfW = 2.6 + shoulderFactor * 1.4;

      for (let iw = -9; iw <= 9; iw++) {
        const w = iw * 0.5;
        if (Math.abs(w) > bandHalfW) continue;
        const [gx, gy, gz] = ringToGrid(u, v, w);

        if (r < R_IN) {
          // Ensure clean hollow finger bore via g.clear() (only above the cushion line)
          if (gy > 13.5) clearAt(g, gx, gy, gz);
          continue;
        }

        // Wave-scroll sinusoidal relief along the outer band surface
        const waveVal = Math.sin(ang * 10 + w * 0.9);
        const localROut = R_OUT + (r > R_OUT - 1.5 && waveVal > 0.25 ? 0.65 : 0);
        if (r > localROut) continue;

        const isBevelEdge = Math.abs(w) >= bandHalfW - 0.7;
        const isWaveCrest = r >= R_OUT - 0.3 && waveVal > 0.35;
        const isWaveTrough = r >= R_OUT - 0.8 && waveVal < -0.45;

        let col;
        if (isWaveCrest) col = PAL.goldGleam;
        else if (isBevelEdge) col = PAL.redGoldBright;
        else if (isWaveTrough) col = PAL.redGoldDark;
        else col = PAL.redGoldMid;

        setMat(g, gx, gy, gz, col, 'metallic_forged');
      }
    }
  }

  // 2. Twin intertwined spiral conch shells flanking the crown (12 o'clock: v ~ 12..18, u ~ -11..+11)
  for (const side of [-1, 1]) {
    // Logarithmic spiral conch path curling inward from outer shoulder toward the central pearl
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps; // 0 = outer wide conch mouth hugging pearl, 1 = tapered pointed conch spire
      const spiralAng = t * Math.PI * 2.35;
      const spiralR = 4.6 * (1 - t * 0.72);
      const cu = side * (5.8 + Math.cos(spiralAng) * spiralR * 0.85 - t * 1.1);
      const cv = 13.0 + Math.sin(spiralAng) * spiralR * 0.78 + t * 2.4;
      const cw = Math.sin(spiralAng * 0.7) * 1.4 + (1 - t) * 1.2;

      // Tube radius tapers cleanly from broad ribbed mouth to delicate golden spire tip
      const tubeR = Math.max(0.75, 2.85 * Math.pow(1 - t, 0.62));
      const ribBoost = Math.sin(t * Math.PI * 14) > 0.3 ? 0.35 : 0;
      const effR = tubeR + ribBoost;
      const rb = Math.ceil(effR);

      for (let du = -rb; du <= rb; du++) {
        for (let dv = -rb; dv <= rb; dv++) {
          for (let dw = -rb; dw <= rb; dw++) {
            const d = Math.hypot(du, dv, dw);
            if (d > effR) continue;
            const [gx, gy, gz] = ringToGrid(cu + du * 0.65, cv + dv * 0.65, cw + dw * 0.65);

            const isRidge = ribBoost > 0 && d > effR - 0.7;
            const col = t > 0.82
              ? PAL.goldGleam
              : isRidge
                ? PAL.redGoldBright
                : dw > 0.3
                  ? PAL.redGoldMid
                  : PAL.redGoldDark;
            setMat(g, gx, gy, gz, col, 'metallic_forged');
          }
        }
      }
    }

    // Small sculpted golden prong clasp curling from the conch lip onto the pearl
    for (let s = 0; s <= 5; s++) {
      const pu = side * (4.2 - s * 0.35);
      const pv = 13.6 + s * 0.45;
      const pw = 1.6 + Math.sin((s / 5) * Math.PI) * 1.2;
      const [gx, gy, gz] = ringToGrid(pu, pv, pw);
      setMat(g, gx, gy, gz, s >= 4 ? PAL.goldGleam : PAL.redGoldBright, 'metallic_forged');
    }
  }

  // 3. Central lustrous iridescent white pearl nestled between the twin conch spirals (u = 0, v = 14.4, w = 1.6)
  const pearlR = 4.25;
  for (let du = -9; du <= 9; du++) {
    for (let dv = -9; dv <= 9; dv++) {
      for (let dw = -9; dw <= 9; dw++) {
        const u = du * 0.5;
        const v = dv * 0.5;
        const w = dw * 0.5;
        const d = Math.hypot(u, v, w);
        if (d > pearlR) continue;
        const [gx, gy, gz] = ringToGrid(u, 14.4 + v, 1.6 + w);

        // Nacreous spherical shading with subtle moonlit specular glint at upper-front crown
        const specDist = Math.hypot(u - 1.1, v - 1.6, w - 2.6);
        if (specDist < 1.35) {
          setMat(g, gx, gy, gz, PAL.pearlSparkle, 'emissive_rune');
        } else if (v + w > 2.0) {
          setMat(g, gx, gy, gz, PAL.pearlLuster, 'porcelain');
        } else if (v + w > -1.2) {
          setMat(g, gx, gy, gz, PAL.pearlIvory, 'porcelain');
        } else {
          setMat(g, gx, gy, gz, PAL.pearlShadow, 'porcelain');
        }
      }
    }
  }

  // 4. Pave aquamarine sea-blue crystal grains sparkling along the conch shoulders & wave crests
  const aquaGems = [
    [-8.6, 10.6, 2.2],
    [8.6, 10.6, 2.2],
    [-11.2, 6.2, 1.4],
    [11.2, 6.2, 1.4],
    [-4.6, 17.6, 1.8],
    [4.6, 17.6, 1.8],
    [0, 10.2, 3.2],
  ];
  for (const [gu, gv, gw] of aquaGems) {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        if (Math.abs(dx) + Math.abs(dy) > 1) continue;
        const [gx, gy, gz] = ringToGrid(gu + dx * 0.7, gv + dy * 0.7, gw);
        const isCore = dx === 0 && dy === 0;
        const col = isCore ? PAL.aquaGlow : dy > 0 ? PAL.aquaGleam : dx > 0 ? PAL.aquaCrystal : PAL.aquaDeep;
        const mat = isCore ? 'emissive_rune' : 'translucent_crystal';
        setMat(g, gx, gy, gz, col, mat);
      }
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

  buildLacquerShellBox(g);
  buildTwinConchGoldBand(g);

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
  name: '双螺赤金指环',
  nameEn: 'Twin Conch Gold Band',
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
});
