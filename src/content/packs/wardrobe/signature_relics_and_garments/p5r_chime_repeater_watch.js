/**
 * @file src/content/packs/wardrobe/signature_relics_and_garments/p5r_chime_repeater_watch.js
 * Phase 5 Wave P5A27 Craft - c9_sig_relic_chime_repeater_watch (报时音簧怀表 / Chime Repeater Watch).
 * High-precision hard-surface micro-voxel signature horological relic sculpted at 1/160m (0.00625m)
 * grain: carved mahogany desktop display stand with hollowed rear easel arch (`g.clear()`) and
 * burgundy inlaid tray, cradling a tilted engraved rose-gold and brass chime-repeater pocket watch
 * with open hinged hunter lid, ivory-white enamel Roman-numeral dial, blued-steel spade hands
 * (`metallic_forged`), skeletonized cutaway recess (`g.clear()`) exposing miniature repeater chime
 * hammers, coiled steel gong, brass escapement gear, and ruby jewel bearing (`translucent_crystal`
 * + `emissive_rune`), topped with a knurled crown, hollowed bow ring (`g.clear()`), and coiled
 * interlocking brass fob chain links resting on the stand, grounded stably at y = 0.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_sig_relic_chime_repeater_watch';
export const id = entryId;

const VS = 1 / 160; // 0.00625m per voxel
const DIM_X = 62;
const DIM_Y = 54;
const DIM_Z = 54;

const CX = 31;
const CZ = 27;

const SIZE_M = Object.freeze([0.3062, 0.275, 0.275]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['signature_relic', 'pocket_watch', 'chime_repeater', 'horology', 'portable']),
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
  style: 'horology_chime_watch',
  portable: true,
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_chime_repeater_watch_inspect',
      kind: 'inspect',
      role: 'inspect_signature_relic',
      actionId: 'equip_or_inspect_relic',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.44 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0.1375, z: 0.1875 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.52 }),
        yawRad: Math.PI,
      }),
    }),
  ]),
});

const PAL = Object.freeze({
  // Carved mahogany display cradle (wood_mahogany)
  mahoganyDeep: 0x2b0e0e,
  mahoganyDark: 0x4a1816,
  mahoganyMid: 0x6e2621,
  mahoganyLight: 0x943b32,
  velvetBurgundy: 0x4f1224,

  // Rose-gold & polished brass watch case, hunter lid, gears & fob chain (metallic_forged)
  roseGoldDark: 0x8c4e3d,
  roseGoldMid: 0xc27761,
  roseGoldBright: 0xe6a58c,
  brassMid: 0xb58938,
  brassGleam: 0xf5da84,

  // Forged steel chime gong, repeater hammers & blued-steel spade hands (metallic_forged)
  steelDark: 0x4b5563,
  steelBright: 0xcbd5e1,
  blueSteelDark: 0x1e3a6e,
  blueSteelBright: 0x3b82f6,

  // Ivory-white enamel Roman dial & indices (glazed_ceramic)
  enamelShadow: 0xd6cfc0,
  enamelIvory: 0xf5efe0,
  enamelInk: 0x1c1c24,

  // Jewel bearings & lid cabochon (translucent_crystal)
  rubyCrystal: 0xe11d48,
  sapphireCrystal: 0x38bdf8,

  // Subtle ruby heart & horological chime glint (emissive_rune)
  rubyGlow: 0xfb7185,
  chimeGoldGlow: 0xfde047,
});

function setMat(g, x, y, z, color, mat = 'wood') {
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

// Watch local frame: centered at (WX, WY, WZ), tilted back by TILT_RAD around X
const WX = CX + 2;
const WY = 22;
const WZ = CZ - 1;
const TILT_RAD = 0.48; // ~27.5 degrees backward tilt so dial faces forward-upward
const CT = Math.cos(TILT_RAD);
const ST = Math.sin(TILT_RAD);

/**
 * Maps local watch coordinates (u = right, v = up on dial, w = out of dial normal)
 * into voxel grid coordinates.
 */
function watchToGrid(u, v, w) {
  const gx = WX + u;
  const gy = WY + v * CT + w * ST;
  const gz = WZ - v * ST + w * CT;
  return [gx, gy, gz];
}

/**
 * Carved mahogany desktop display stand (y = 0..24) with inlaid brass trim,
 * burgundy tray pad, hollowed rear easel arch (g.clear()), and front cradle rest.
 */
function buildMahoganyStand(g) {
  // Stepped oval-chamfered mahogany plinth base (y = 0..4)
  for (let y = 0; y <= 4; y++) {
    const rx = 21 - (y >= 3 ? 2 : y === 2 ? 1 : 0);
    const rz = 17 - (y >= 3 ? 2 : y === 2 ? 1 : 0);
    for (let x = CX - rx; x <= CX + rx; x++) {
      for (let z = CZ - rz; z <= CZ + rz; z++) {
        const nx = (x - CX) / rx;
        const nz = (z - CZ) / rz;
        const r2 = nx * nx + nz * nz;
        if (r2 > 1.0) continue;

        const isBrassWire = y === 2 && r2 > 0.84;
        const isTray = y === 4 && r2 < 0.72;
        if (isBrassWire) {
          setMat(g, x, y, z, PAL.brassMid, 'metallic_forged');
        } else if (isTray) {
          setMat(g, x, y, z, PAL.velvetBurgundy, 'cloth');
        } else {
          const col = y === 0
            ? PAL.mahoganyDeep
            : r2 > 0.8
              ? PAL.mahoganyLight
              : (x + z) % 4 === 0
                ? PAL.mahoganyDark
                : PAL.mahoganyMid;
          setMat(g, x, y, z, col, 'wood');
        }
      }
    }
  }

  // Carved rear mahogany easel backrest supporting the watch drum (z = CZ - 11 .. CZ - 5, y = 4..26)
  for (let y = 4; y <= 26; y++) {
    const t = (y - 4) / 22;
    const halfW = Math.round(9.5 - t * 2.5);
    const zBack = Math.round(CZ - 10 - t * 3.2);
    for (let dx = -halfW; dx <= halfW; dx++) {
      for (let dz = 0; dz <= 2; dz++) {
        const isEdge = Math.abs(dx) >= halfW - 1 || y === 26;
        const col = isEdge ? PAL.mahoganyLight : dz === 0 ? PAL.mahoganyDark : PAL.mahoganyMid;
        setMat(g, WX + dx, y, zBack + dz, col, 'wood');
      }
    }
  }
  // Hollow out an arched lightening window in the rear easel backrest via g.clear()
  for (let y = 7; y <= 17; y++) {
    const hw = y <= 13 ? 3 : y <= 15 ? 2 : 1;
    const t = (y - 4) / 22;
    const zBack = Math.round(CZ - 10 - t * 3.2);
    for (let dx = -hw; dx <= hw; dx++) {
      for (let dz = -1; dz <= 3; dz++) {
        clearAt(g, WX + dx, y, zBack + dz);
      }
    }
  }

  // Forward wooden cradle saddle supporting the bottom arc of the watch drum (y = 4..10)
  for (let y = 4; y <= 10; y++) {
    for (let dx = -7; dx <= 7; dx++) {
      const curveY = 7 + Math.round((dx * dx) / 22);
      if (y > curveY) continue;
      for (let dz = 2; dz <= 6; dz++) {
        const isRim = y === curveY && dz === 6;
        setMat(g, WX + dx, y, CZ + dz, isRim ? PAL.brassMid : PAL.mahoganyMid, isRim ? 'metallic_forged' : 'wood');
      }
    }
  }
}

/**
 * Engraved rose-gold & brass chime-repeater pocket watch drum tilted at ~27.5 deg:
 * - Coin-edge rose-gold case, side repeater slide lever, stepped bezel
 * - Ivory-white enamel Roman dial, blued-steel spade hands
 * - Skeletonized cutaway window (g.clear()) exposing steel chime gong, twin repeater hammers,
 *   brass toothed escapement gear & ruby jewel bearing
 * - Knurled top crown & hollowed bow suspension ring (g.clear())
 */
function buildChimeRepeaterWatch(g) {
  const R_CASE = 15.2;
  const R_DIAL = 13.0;

  // Dense local-space sampling so tilted circular drum has zero stair-step holes
  for (let iu = -32; iu <= 32; iu++) {
    const u = iu * 0.5;
    for (let iv = -32; iv <= 32; iv++) {
      const v = iv * 0.5;
      const r = Math.hypot(u, v);
      if (r > R_CASE) continue;

      const ang = Math.atan2(v, u); // 0 = 3 o'clock, PI/2 = 12 o'clock

      // Watch drum thickness: w in [-4.0 .. +3.2]
      for (let iw = -8; iw <= 6; iw++) {
        const w = iw * 0.5;
        const [gx, gy, gz] = watchToGrid(u, v, w);

        // Rear domed rose-gold back case (w <= -2.0)
        if (w <= -2.0) {
          const backDomeR = R_CASE - Math.max(0, (-w - 2.0) * 1.4);
          if (r > backDomeR) continue;
          const isEngineTurn = Math.floor(r) % 3 === 0;
          const col = isEngineTurn ? PAL.roseGoldBright : PAL.roseGoldMid;
          setMat(g, gx, gy, gz, col, 'metallic_forged');
          continue;
        }

        // Fluted coin-edge rose-gold outer case wall & raised front bezel rim (r >= R_DIAL)
        if (r >= R_DIAL) {
          if (w > 3.0) continue;
          const isCoinFlute = Math.floor((ang + Math.PI) * 18) % 2 === 0;
          const isFrontBezel = w >= 1.5;
          const col = isFrontBezel
            ? (r < R_DIAL + 1.1 ? PAL.brassGleam : PAL.roseGoldBright)
            : isCoinFlute
              ? PAL.roseGoldMid
              : PAL.roseGoldDark;
          setMat(g, gx, gy, gz, col, 'metallic_forged');
          continue;
        }

        // Interior dial & skeletonized repeater cutaway (r < R_DIAL)
        if (w >= 2.0) continue; // Air space inside bezel rim above dial

        // Skeletonized repeater window in lower-right & right sector (ang in [-1.15 .. +0.45], r in [4.2 .. 11.6])
        const inCutaway = ang >= -1.15 && ang <= 0.45 && r >= 4.4 && r <= 11.4;

        if (inCutaway) {
          if (w > 0.2) {
            // Hollow recessed window cavity via g.clear()
            clearAt(g, gx, gy, gz);
          } else if (w >= -0.6) {
            // Exposed horological mechanism inside the cutaway!
            // 1. Coiled steel chime gong arc along outer cutaway rim (r in [9.8..10.9])
            if (r >= 9.7 && r <= 10.9) {
              setMat(g, gx, gy, gz, PAL.steelBright, 'metallic_forged');
            }
            // 2. Miniature brass toothed escapement gear centered at (u=6.8, v=-2.8)
            else {
              const gdx = u - 6.8;
              const gdy = v + 2.8;
              const gr = Math.hypot(gdx, gdy);
              const gang = Math.atan2(gdy, gdx);
              const tooth = Math.sin(gang * 8) > 0 ? 0.55 : 0;
              if (gr <= 3.1 + tooth && gr >= 1.2) {
                setMat(g, gx, gy, gz, gr > 2.6 ? PAL.brassGleam : PAL.brassMid, 'metallic_forged');
              } else if (gr < 1.2) {
                // Ruby jewel pivot bearing
                setMat(g, gx, gy, gz, gr < 0.6 ? PAL.rubyGlow : PAL.rubyCrystal, gr < 0.6 ? 'emissive_rune' : 'translucent_crystal');
              }
              // 3. Forged-steel repeater chime hammer arm at upper cutaway (u in [5.5..9.5], v in [1.2..2.8])
              else if (u >= 5.2 && u <= 9.6 && v >= 0.8 && v <= 2.9 && Math.abs(v - (1.8 + (u - 7.0) * 0.15)) < 0.85) {
                const isHammerHead = u >= 8.4;
                setMat(g, gx, gy, gz, isHammerHead ? PAL.chimeGoldGlow : PAL.steelBright, isHammerHead ? 'emissive_rune' : 'metallic_forged');
              } else {
                // Dark brushed steel movement bridge plate behind mechanism
                setMat(g, gx, gy, gz, PAL.steelDark, 'metallic_forged');
              }
            }
          } else {
            setMat(g, gx, gy, gz, PAL.steelDark, 'metallic_forged');
          }
          continue;
        }

        // Solid ivory-white enamel dial plate (w in [-1.5 .. +1.0])
        if (w <= 1.0) {
          if (w < 0.4) {
            setMat(g, gx, gy, gz, PAL.enamelShadow, 'ceramic');
          } else {
            // Surface of ivory enamel dial: chapter ring, Roman hour markers, sub-seconds dial
            let col = PAL.enamelIvory;
            let mat = 'ceramic';

            // Outer minute railroad track
            if (r >= 11.4 && r <= 12.2) {
              const tick = Math.floor((ang + Math.PI) * 19.1) % 2 === 0;
              col = tick ? PAL.enamelInk : PAL.enamelShadow;
            }
            // 12 Roman hour index blocks around r in [8.8 .. 11.0]
            else if (r >= 8.8 && r <= 10.9) {
              const hourSector = ((ang + Math.PI * 2) % (Math.PI / 6));
              const distToHour = Math.min(hourSector, Math.PI / 6 - hourSector);
              if (distToHour < 0.085) {
                col = PAL.enamelInk;
              }
            }
            // Recessed small-seconds sub-dial centered at 6 o'clock (u = 0, v = -5.8)
            const subR = Math.hypot(u, v + 5.8);
            if (subR >= 2.7 && subR <= 3.3) {
              col = PAL.brassMid;
              mat = 'metallic_forged';
            } else if (subR < 2.7) {
              col = subR < 0.7 ? PAL.blueSteelBright : PAL.enamelShadow;
              mat = subR < 0.7 ? 'metallic_forged' : 'ceramic';
            }

            setMat(g, gx, gy, gz, col, mat);
          }
        }
      }
    }
  }

  // Blued-steel spade hour hand (pointing to ~10:10 -> hour hand at 150 deg, minute hand at 35 deg)
  // Hour hand: length 7.5 along (-0.86, +0.50)
  for (let s = 0; s <= 15; s++) {
    const t = s / 15;
    const u = -0.86 * (t * 7.5);
    const v = 0.5 * (t * 7.5);
    const hw = t > 0.55 && t < 0.8 ? 0.9 : 0.45;
    for (let o = -1; o <= 1; o++) {
      const [gx, gy, gz] = watchToGrid(u + 0.5 * o * hw, v + 0.86 * o * hw, 1.55);
      setMat(g, gx, gy, gz, t > 0.7 ? PAL.blueSteelBright : PAL.blueSteelDark, 'metallic_forged');
    }
  }
  // Minute hand: length 10.6 along (+0.82, +0.57)
  for (let s = 0; s <= 21; s++) {
    const t = s / 21;
    const u = 0.82 * (t * 10.6);
    const v = 0.57 * (t * 10.6);
    const [gx, gy, gz] = watchToGrid(u, v, 1.85);
    setMat(g, gx, gy, gz, t > 0.65 ? PAL.blueSteelBright : PAL.blueSteelDark, 'metallic_forged');
  }
  // Center golden pinion cap
  for (let du = -1; du <= 1; du++) {
    for (let dv = -1; dv <= 1; dv++) {
      if (Math.abs(du) + Math.abs(dv) > 1) continue;
      const [gx, gy, gz] = watchToGrid(du * 0.7, dv * 0.7, 2.0);
      setMat(g, gx, gy, gz, du === 0 && dv === 0 ? PAL.brassGleam : PAL.roseGoldBright, 'metallic_forged');
    }
  }

  // Side chime-repeater slide lever on the left case flank (around 8 o'clock, u ~ -15.5)
  for (let s = -4; s <= 4; s++) {
    const ang = Math.PI + s * 0.08;
    const u = Math.cos(ang) * (R_CASE + 1.2);
    const v = Math.sin(ang) * (R_CASE + 1.2);
    const [gx, gy, gz] = watchToGrid(u, v, 0);
    setMat(g, gx, gy, gz, Math.abs(s) <= 1 ? PAL.brassGleam : PAL.roseGoldDark, 'metallic_forged');
  }

  // Knurled rose-gold winding crown at 12 o'clock (v = R_CASE + 1 .. R_CASE + 4)
  for (let s = 0; s <= 7; s++) {
    const v = R_CASE + s * 0.55;
    const cr = s < 3 ? 1.8 : 2.8;
    for (let du = -3; du <= 3; du++) {
      for (let dw = -3; dw <= 3; dw++) {
        if (Math.hypot(du, dw) > cr) continue;
        const [gx, gy, gz] = watchToGrid(du * 0.8, v, dw * 0.8 - 0.5);
        const col = (du + s) % 2 === 0 ? PAL.brassGleam : PAL.roseGoldMid;
        setMat(g, gx, gy, gz, col, 'metallic_forged');
      }
    }
  }

  // Oval hollowed bow suspension ring at top of crown (v = R_CASE + 3 .. R_CASE + 10)
  const bowV0 = R_CASE + 6.8;
  for (let a = 0; a < 48; a++) {
    const ang = (a / 48) * Math.PI * 2;
    const bu = Math.cos(ang) * 4.4;
    const bv = bowV0 + Math.sin(ang) * 3.6;
    const [gx, gy, gz] = watchToGrid(bu, bv, -0.5);
    setMat(g, gx, gy, gz, Math.sin(ang) > 0 ? PAL.brassGleam : PAL.roseGoldBright, 'metallic_forged');
    const [gx2, gy2, gz2] = watchToGrid(bu * 0.92, bv, 0.3);
    setMat(g, gx2, gy2, gz2, PAL.roseGoldMid, 'metallic_forged');
  }
  // Explicitly clear bow ring center aperture via g.clear()
  for (let du = -2; du <= 2; du++) {
    for (let dv = -1; dv <= 1; dv++) {
      const [gx, gy, gz] = watchToGrid(du, bowV0 + dv, -0.3);
      clearAt(g, gx, gy, gz);
    }
  }
}

/**
 * Open hinged rose-gold hunter lid swinging open ~105 deg from the 9 o'clock left hinge,
 * displaying an engraved inner guilloche sunburst and sapphire cabochon center.
 */
function buildOpenHunterLid(g) {
  // Hinge barrel at 9 o'clock (u = -15.2, v = 0)
  const [hx, hy, hz] = watchToGrid(-15.4, 0, 1.2);
  for (let dy = -3; dy <= 3; dy++) {
    setMat(g, hx, hy + dy, hz, dy % 2 === 0 ? PAL.brassGleam : PAL.roseGoldDark, 'metallic_forged');
    setMat(g, hx - 1, hy + dy, hz, PAL.roseGoldMid, 'metallic_forged');
  }

  // Lid swings open to the left (-X) and forward (+Z) at ~108 deg from the dial face
  const lidR = 13.8;
  // Lid plane basis: lidU points left-forward (-0.42, 0, +0.91), lidV points along watch up (0, CT, -ST)
  const lidU = [-0.46, 0.08, 0.88];
  const lidV = [0, CT, -ST];
  const lidN = [0.88, 0.04, 0.46]; // inward-facing normal of open lid

  for (let ia = -28; ia <= 28; ia++) {
    const a = ia * 0.5;
    for (let ib = -28; ib <= 28; ib++) {
      const b = ib * 0.5;
      const r = Math.hypot(a, b);
      if (r > lidR) continue;

      // Center of lid is shifted along lidU by lidR from the hinge
      const da = a + lidR;
      const dome = Math.max(0, (1 - (r / lidR) * (r / lidR)) * 1.8);

      for (let t = 0; t <= 1; t++) {
        const offN = -dome * (1 - t) - t * 1.1;
        const gx = hx + lidU[0] * da + lidV[0] * b + lidN[0] * offN;
        const gy = hy + lidU[1] * da + lidV[1] * b + lidN[1] * offN;
        const gz = hz + lidU[2] * da + lidV[2] * b + lidN[2] * offN;

        let col = PAL.roseGoldMid;
        let mat = 'metallic_forged';
        if (t === 0) {
          // Inner decorated lid face: sunburst engraving + central sapphire cabochon
          const ang = Math.atan2(b, a);
          const isRay = Math.floor((ang + Math.PI) * 8) % 2 === 0;
          if (r < 2.2) {
            col = PAL.sapphireCrystal;
            mat = 'translucent_crystal';
          } else if (r >= lidR - 1.6) {
            col = PAL.brassGleam;
          } else if (r >= 5.2 && r <= 6.2) {
            col = PAL.brassGleam;
          } else {
            col = isRay ? PAL.roseGoldBright : PAL.roseGoldMid;
          }
        } else {
          col = r > lidR - 2.0 ? PAL.roseGoldDark : PAL.roseGoldMid;
        }
        setMat(g, gx, gy, gz, col, mat);
      }
    }
  }
}

/**
 * Interlocking forged-brass fob chain descending from the top bow ring down the right flank
 * onto the mahogany display tray, coiled neatly with hollowed link centers (g.clear()) and an
 * octagonal brass fob charm.
 */
function buildCoiledFobChain(g) {
  // Draped chain descent from right side of bow ring down to the mahogany tray (x ~ 46..50, z ~ 22..35)
  const path = [
    [WX + 4, 41, WZ - 10],
    [WX + 9, 38, WZ - 8],
    [WX + 14, 32, WZ - 4],
    [WX + 17, 23, WZ + 1],
    [WX + 18, 14, WZ + 5],
    [WX + 16, 7, WZ + 8],
    [WX + 12, 5, WZ + 11],
    [WX + 6, 5, WZ + 12],
    [WX + 1, 5, WZ + 10],
    [WX - 4, 5, WZ + 12],
  ];

  for (let seg = 0; seg < path.length - 1; seg++) {
    const p0 = path[seg];
    const p1 = path[seg + 1];
    const subSteps = 10;
    for (let s = 0; s <= subSteps; s++) {
      const t = s / subSteps;
      const cx = p0[0] + (p1[0] - p0[0]) * t;
      const cy = p0[1] + (p1[1] - p0[1]) * t;
      const cz = p0[2] + (p1[2] - p0[2]) * t;

      const isLinkEdge = s % 4 === 0 || s % 4 === 2;
      const col = (seg + s) % 3 === 0 ? PAL.brassGleam : PAL.brassMid;
      setMat(g, cx, cy, cz, col, 'metallic_forged');
      if (isLinkEdge) {
        setMat(g, cx + 1, cy, cz, PAL.brassMid, 'metallic_forged');
        setMat(g, cx, cy + 1, cz, PAL.brassGleam, 'metallic_forged');
        setMat(g, cx, cy, cz + 1, PAL.roseGoldDark, 'metallic_forged');
      }
    }
  }

  // Three flat coiled brass oval links resting on the front mahogany tray with g.clear() centers
  const trayLinks = [
    [WX + 11, 5, WZ + 10],
    [WX + 5, 5, WZ + 12],
    [WX - 1, 5, WZ + 11],
  ];
  for (const [lx, ly, lz] of trayLinks) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > 2.4) continue;
        if (d < 1.1) {
          clearAt(g, lx + dx, ly, lz + dz);
        } else {
          setMat(g, lx + dx, ly, lz + dz, dx + dz > 0 ? PAL.brassGleam : PAL.brassMid, 'metallic_forged');
        }
      }
    }
  }

  // Octagonal rose-gold & ruby fob seal charm at the chain end on the front tray
  const fx = WX - 6;
  const fy = 5;
  const fz = WZ + 12;
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      if (Math.abs(dx) + Math.abs(dz) > 3) continue;
      const isCenter = dx === 0 && dz === 0;
      setMat(g, fx + dx, fy, fz + dz, PAL.roseGoldMid, 'metallic_forged');
      setMat(
        g,
        fx + dx,
        fy + 1,
        fz + dz,
        isCenter ? PAL.rubyCrystal : PAL.brassGleam,
        isCenter ? 'translucent_crystal' : 'metallic_forged'
      );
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

  buildMahoganyStand(g);
  buildChimeRepeaterWatch(g);
  buildOpenHunterLid(g);
  buildCoiledFobChain(g);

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
  name: '报时音簧怀表',
  nameEn: 'Chime Repeater Watch',
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
});
