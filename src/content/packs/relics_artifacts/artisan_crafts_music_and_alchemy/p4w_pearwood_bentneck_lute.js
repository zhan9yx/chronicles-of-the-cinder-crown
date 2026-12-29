/**
 * @file src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy/p4w_pearwood_bentneck_lute.js
 * Pack: pack_c8_artisan_crafts_music_and_alchemy
 * Pearwood Bent-Neck Lute (梨木曲颈鲁特琴):
 * - Portable freestanding Renaissance pearwood lute at VS = 1/80 m/voxel (~0.78 m length
 *   x 0.36 m bowl width, zero welded cradle/display stand, single 6-connected solid structure
 *   grounded cleanly at gy = 0 on its rosewood & brass end-clasp tailblock).
 * - Coopered teardrop vaulted gourd bowl alternating golden pearwood and dark rosewood ribs
 *   with pale purfling seams, hollow acoustic chamber, Alpine spruce soundboard with carved
 *   geometric openwork rosette soundhole, ebony & ivory tie-bridge, tapered pearwood neck
 *   with ebony fingerboard and inlaid brass fret wires (metallic_forged), iconic bent-back
 *   pegbox with 8 carved boxwood tuning pegs, and 5 taut gut string courses.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_art_pearwood_bentneck_lute';

const VS = 1 / 80;
const DIM_X = 34;
const DIM_Y = 66;
const DIM_Z = 32;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['instrument', 'lute', 'strings', 'music', 'artisan', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.3625, 0.7875, 0.2376]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.3625, 0.7875, 0.2376]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: '梨木曲颈鲁特琴',
  category: 'instrument_portable',
  subCategory: 'bentneck_lute',
  voxelSizeMeters: VS,
  interactionSockets: Object.freeze([]),
});

// Evaluate paint() immediately into integer hex constants (no function values stored)
const P_PEAR = paint('timber', 0xcc904e);
const P_ROSE = paint('timber', 0x632b1d);
const P_SPRUCE = paint('timber', 0xe2c388);
const P_BRASS = paint('metal', 0xd6a642);

const PAL = Object.freeze({
  // Golden pearwood staves & neck
  pearDark: 0xb37436,
  pearMid: P_PEAR(4, 10, 4),
  pearLight: 0xe3b174,

  // Dark rosewood staves, binding & pegbox cheeks
  roseAbyss: 0x451c12,
  roseMid: P_ROSE(4, 10, 4),
  roseLight: 0x853d2b,

  // Alpine spruce soundboard
  spruceDark: 0xcfad6d,
  spruceMid: P_SPRUCE(4, 10, 4),
  spruceLight: 0xefd6a2,

  // Ebony fingerboard & tie-bridge
  ebonyDark: 0x1e1c24,
  ebonyMid: 0x33303c,

  // Brass frets, end-clasp & finial (metallic_forged)
  brassDark: 0x9c7120,
  brassMid: P_BRASS(2, 6, 2),
  brassBright: 0xf4cf6e,

  // Ivory nut, saddle, purfling & peg buttons
  ivoryBright: 0xf4ede0,
  ivoryShaded: 0xd9ceb8,

  // Carved boxwood tuning pegs
  boxwoodDark: 0xc79846,
  boxwoodLight: 0xe0b765,

  // Gut strings & crimson silk end-knot
  gutString: 0xf7f3e8,
  silkCrimson: 0x8f242c,
});

const MAT_MATTE = 'timber';
const MAT_METAL = 'brass';
const MAT_IVORY = 'plaster';
const MAT_SILK = 'silk';

/**
 * 1. Coopered teardrop vaulted gourd bowl (y = 0..38, soundboard at zBoard = 26)
 *    with alternating pearwood/rosewood staves, hollow acoustic chamber, spruce top,
 *    openwork geometric rosette, and ebony tie-bridge.
 */
function buildLuteBowlAndSoundboard(g, cx, zBoard) {
  // Grounded rosewood & brass end-clasp tailblock resting flat at y = 0..2
  g.box(cx - 3, 0, zBoard - 4, cx + 3, 1, zBoard, PAL.roseAbyss, MAT_MATTE);
  g.box(cx - 2, 0, zBoard - 3, cx + 2, 0, zBoard - 1, PAL.brassMid, MAT_METAL);
  g.set(cx, 0, zBoard - 2, PAL.brassBright, MAT_METAL);

  // Teardrop vaulted acoustic bowl (y = 1..38)
  for (let y = 1; y <= 38; y++) {
    const t = (y - 1) / 37;
    // Classic pear-shaped lute silhouette: plump lower bout peaking around t = 0.38, tapering smoothly into neck
    const rx = Math.max(3, Math.round(14.0 * Math.sin(Math.pow(t, 0.72) * Math.PI)));
    const depth = Math.max(4, Math.round(11.5 * Math.sin(Math.pow(t, 0.74) * Math.PI)));

    for (let dx = -rx; dx <= rx; dx++) {
      const fracX = dx / Math.max(1, rx);
      const zBack = zBoard - Math.max(2, Math.round(Math.sqrt(Math.max(0, 1 - fracX * fracX)) * depth));

      for (let z = zBack; z <= zBoard; z++) {
        if (z === zBoard) {
          // Flat Alpine spruce soundboard with rosewood & ivory purfling border
          const isOuterRim = Math.abs(dx) >= rx - 1 || y <= 2 || y >= 37;
          const isPurfling = !isOuterRim && (Math.abs(dx) === rx - 2 || y === 3);
          let col;
          if (isOuterRim) {
            col = PAL.roseAbyss;
          } else if (isPurfling) {
            col = PAL.ivoryShaded;
          } else {
            // Subtle vertical spruce wood-grain bands
            const grain = ((cx + dx) % 4 === 0) ? PAL.spruceDark : (((cx + dx) % 2 === 0) ? PAL.spruceLight : PAL.spruceMid);
            col = grain;
          }
          g.set(cx + dx, y, z, col, isPurfling ? MAT_IVORY : MAT_MATTE);
        } else {
          // Hollow acoustic interior cavity behind rosette (keep 2-cell solid shell wall)
          if (z > zBack + 2 && Math.abs(dx) < rx - 2 && y > 4 && y < 34) continue;
          // 9 coopered alternating pearwood & rosewood staves across azimuth
          const ang = Math.atan2(zBoard - z, dx); // 0..PI
          const staveRaw = (ang / Math.PI) * 9.0;
          const staveIdx = Math.floor(staveRaw);
          const nearSeam = Math.abs(staveRaw - Math.round(staveRaw)) < 0.08 && z === zBack;
          let col;
          if (nearSeam) {
            col = PAL.ivoryShaded;
          } else if (staveIdx % 2 === 0) {
            col = (y % 4 === 0) ? PAL.pearLight : ((y % 4 === 2) ? PAL.pearDark : PAL.pearMid);
          } else {
            col = (y % 4 === 0) ? PAL.roseLight : ((y % 4 === 2) ? PAL.roseAbyss : PAL.roseMid);
          }
          g.set(cx + dx, y, z, col, nearSeam ? MAT_IVORY : MAT_MATTE);
        }
      }
    }
  }

  // Carved geometric openwork rosette soundhole centered at (cx, 23, zBoard), radius = 5
  const ryCenter = 23;
  for (let dy = -5; dy <= 5; dy++) {
    for (let dx = -5; dx <= 5; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 5.2) continue;
      const isOuterRing = d >= 4.1;
      const isCenterHub = d <= 1.2;
      const isSpoke = Math.abs(dx) === 0 || Math.abs(dy) === 0 || (Math.abs(dx) + Math.abs(dy) === 3);
      if (isOuterRing) {
        const col = (dx + dy) % 2 === 0 ? PAL.brassMid : PAL.pearDark;
        g.set(cx + dx, ryCenter + dy, zBoard, col, (dx + dy) % 2 === 0 ? MAT_METAL : MAT_MATTE);
      } else if (isCenterHub) {
        g.set(cx + dx, ryCenter + dy, zBoard, PAL.pearLight, MAT_MATTE);
      } else if (isSpoke) {
        g.set(cx + dx, ryCenter + dy, zBoard, PAL.pearMid, MAT_MATTE);
      } else {
        g.clear(cx + dx, ryCenter + dy, zBoard);
      }
    }
  }

  // Sculpted ebony & ivory tie-bridge on lower soundboard (y = 9..11, z = zBoard+1)
  g.box(cx - 6, 9, zBoard + 1, cx + 6, 11, zBoard + 1, PAL.ebonyDark, MAT_MATTE);
  g.box(cx - 5, 10, zBoard + 1, cx + 5, 10, zBoard + 1, PAL.ebonyMid, MAT_MATTE);
  // Decorative carved rosewood bridge wings & ivory string saddle
  g.set(cx - 7, 10, zBoard + 1, PAL.roseLight, MAT_MATTE);
  g.set(cx + 7, 10, zBoard + 1, PAL.roseLight, MAT_MATTE);
  g.box(cx - 4, 11, zBoard + 1, cx + 4, 11, zBoard + 1, PAL.ivoryBright, MAT_IVORY);
  // Crimson silk decorative knot at tailblock clasp
  g.box(cx - 1, 2, zBoard + 1, cx + 1, 3, zBoard + 1, PAL.silkCrimson, MAT_SILK);
}

/**
 * 2. Tapered pearwood neck, ebony fingerboard, inlaid brass fret wires & ivory nut (y = 37..57).
 */
function buildNeckAndFingerboard(g, cx, zBoard) {
  for (let y = 37; y <= 57; y++) {
    const t = (y - 37) / 20;
    const halfW = y < 44 ? 4 : 3;
    const isFret = y === 40 || y === 43 || y === 46 || y === 49 || y === 52 || y === 55;
    const isNut = y === 57;

    // Rounded pearwood neck back (z = zBoard - 3 .. zBoard - 1)
    for (let dx = -halfW; dx <= halfW; dx++) {
      for (let dz = -3; dz <= -1; dz++) {
        if (dz === -3 && Math.abs(dx) >= halfW - 1) continue;
        const isCenterStripe = dx === 0 && dz === -3;
        const col = isCenterStripe
          ? PAL.roseMid
          : ((y + dx) % 3 === 0 ? PAL.pearDark : PAL.pearMid);
        g.set(cx + dx, y, zBoard + dz, col, MAT_MATTE);
      }
    }

    // Polished ebony fingerboard flush with soundboard (z = zBoard .. zBoard + 1)
    for (let dx = -halfW; dx <= halfW; dx++) {
      if (isNut) {
        g.box(cx + dx, y, zBoard, cx + dx, y, zBoard + 1, PAL.ivoryBright, MAT_IVORY);
      } else if (isFret) {
        g.set(cx + dx, y, zBoard, PAL.ebonyDark, MAT_MATTE);
        g.set(cx + dx, y, zBoard + 1, PAL.brassBright, MAT_METAL);
      } else {
        const isDot = dx === 0 && (y === 44 || y === 50 || y === 53);
        g.set(cx + dx, y, zBoard, PAL.ebonyDark, MAT_MATTE);
        g.set(cx + dx, y, zBoard + 1, isDot ? PAL.ivoryBright : (Math.abs(dx) === halfW ? PAL.ebonyMid : PAL.ebonyDark), isDot ? MAT_IVORY : MAT_MATTE);
      }
    }

    // Smooth neck heel graft at y = 37..40 (z = zBoard - 4)
    if (y <= 40) {
      g.box(cx - 2, y, zBoard - 4, cx + 2, y, zBoard - 4, PAL.roseMid, MAT_MATTE);
    }
  }
}

/**
 * 3. Signature ~75-degree bent-back Renaissance pegbox (z = zBoard -> zBoard - 14)
 *    with 8 carved boxwood tuning pegs and brass finial cap.
 */
function buildBentPegbox(g, cx, zBoard) {
  // Pegbox extends rearward from (y = 57, z = zBoard) to (y = 61, z = zBoard - 14)
  let prevY = 57;
  for (let step = 0; step <= 14; step++) {
    const t = step / 14;
    const z = zBoard - step;
    const yc = Math.round(57 + t * 4.0);
    const yMin = Math.min(yc, prevY);
    const yMax = Math.max(yc, prevY);
    prevY = yc;

    const halfW = step < 11 ? 3 : 2;
    for (let yRun = yMin; yRun <= yMax; yRun++) {
      // Pegbox cheek walls (left & right) + solid back floor, leaving central string channel open!
      g.box(cx - halfW, yRun - 1, z, cx + halfW, yRun - 1, z, PAL.roseMid, MAT_MATTE);
      g.box(cx - halfW, yRun, z, cx - halfW + 1, yRun + 1, z, (step % 2 === 0) ? PAL.pearMid : PAL.pearDark, MAT_MATTE);
      g.box(cx + halfW - 1, yRun, z, cx + halfW, yRun + 1, z, (step % 2 === 0) ? PAL.pearMid : PAL.pearDark, MAT_MATTE);
      // Coiled gut string turns visible inside the open pegbox trough
      if (step >= 2 && step <= 11 && step % 3 === 0) {
        g.box(cx - 1, yRun, z, cx + 1, yRun, z, PAL.ivoryShaded, MAT_SILK);
      }
    }
  }

  // Carved finial end-cap & brass tip at the far rear end of the pegbox (z = zBoard - 15)
  const zEnd = zBoard - 15;
  g.box(cx - 2, 60, zEnd, cx + 2, 62, zEnd, PAL.roseAbyss, MAT_MATTE);
  g.box(cx - 1, 60, zEnd - 1, cx + 1, 62, zEnd - 1, PAL.brassBright, MAT_METAL);

  // 8 lateral carved boxwood tuning pegs (4 on -X cheek, 4 on +X cheek) with ivory buttons
  const pegSteps = [3, 6, 9, 12];
  for (const ps of pegSteps) {
    const zp = zBoard - ps;
    const yp = Math.round(57 + (ps / 14) * 4.0);
    for (const side of [-1, 1]) {
      // Peg shaft passing through cheek wall
      g.box(cx + side * 3, yp, zp, cx + side * 6, yp, zp, PAL.boxwoodDark, MAT_MATTE);
      // Carved flat boxwood tuning paddle head
      g.box(cx + side * 6, yp - 1, zp, cx + side * 7, yp + 1, zp, PAL.boxwoodLight, MAT_MATTE);
      // Ivory peg button tip
      g.set(cx + side * 8, yp, zp, PAL.ivoryBright, MAT_IVORY);
    }
  }
}

/**
 * 4. 5 taut gut string courses running from the ebony tie-bridge (y = 11) over the
 *    openwork rosette up to the ivory nut (y = 57) and into the bent pegbox.
 */
function buildGutStrings(g, cx, zBoard) {
  const courses = [-3, -1, 0, 2, 3];
  // 5 clearly spaced taut courses along z = zBoard + 2 (anchored to bridge at y = 11 and nut at y = 57)
  const xOffsets = [-4, -2, 0, 2, 4];
  for (let i = 0; i < xOffsets.length; i++) {
    const xBridge = cx + xOffsets[i];
    const xNut = cx + courses[i];
    // Anchor string ends directly onto bridge (zBoard+1) and nut (zBoard+1)
    strand(g, [
      [xBridge, 11, zBoard + 1],
      [xBridge, 12, zBoard + 2],
      [xNut, 56, zBoard + 2],
      [xNut, 57, zBoard + 1],
    ], i % 2 === 0 ? PAL.gutString : PAL.ivoryShaded, 0, MAT_SILK);
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const isId = typeof idOrCtx === 'string';
  const id = isId ? idOrCtx : (idOrCtx.id || entryId);
  const ctx = isId ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);
  const cx = Math.floor(DIM_X / 2);
  const zBoard = 26;

  buildLuteBowlAndSoundboard(g, cx, zBoard);
  buildNeckAndFingerboard(g, cx, zBoard);
  buildBentPegbox(g, cx, zBoard);
  buildGutStrings(g, cx, zBoard);

  return finish(id, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts: [],
  });
}
