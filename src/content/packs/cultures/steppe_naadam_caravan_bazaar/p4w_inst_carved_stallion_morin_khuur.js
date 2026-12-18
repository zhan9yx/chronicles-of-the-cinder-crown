/**
 * @file src/content/packs/cultures/steppe_naadam_caravan_bazaar/p4w_inst_carved_stallion_morin_khuur.js
 * Phase 4 Part B Craft - c4_sk_inst_carved_stallion_morin_khuur (草原雕马头琴 / Carved Stallion Morin Khuur).
 * High-precision portable musical instrument sculpted at 1/80m (0.0125m) grain for 1.75m human scale:
 * trapezoidal hide-stretched birch & walnut soundbox with carved S-scroll sound holes, steppe
 * Ulzii cloud-knot inlay, brass perimeter studs, bone bridge and horn tailpiece, slender rosewood
 * fingerboard neck, dual lateral fluted tuning pegs, 3D sculpted stallion horse-head scroll with
 * flowing mane and crimson ceremonial khadag collar, taut dual horsehair strings, and companion
 * arched willow horsehair bow lashed to the neck heel. Grounded directly on its bottom endpin
 * (minY = 0, groundOffsetY = 0, zero display pedestal).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_sk_inst_carved_stallion_morin_khuur';
export const id = entryId;

const VS = 1 / 80; // 0.0125m per voxel
const DIM_X = 48;
const DIM_Y = 96;
const DIM_Z = 36;

const CX = 22;
const CZ = 17;

// Approximate occupied dimensions in meters (updated to match exact voxel span: 30x94x15 cells)
const SIZE_M = Object.freeze([0.3625, 1.175, 0.1625]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['instrument', 'musical_instrument', 'steppe', 'portable']),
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

export const furnishingMeta = Object.freeze({
  category: 'musical_instrument',
  culture: 'steppe_naadam',
  portable: true,
  interactionSockets: Object.freeze([]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '草原雕马头琴',
  nameEn: 'Carved Stallion Morin Khuur',
  category: 'instrument',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  atomicSpec,
  furnishingMeta,
});

const PAL = Object.freeze({
  // Layered walnut, red-cedar & oiled birch woodgrain
  walnutDeep: 0x3b2416,
  walnutMid: 0x573620,
  walnutWarm: 0x73492c,
  cedarRich: 0x8f5630,
  birchHoney: 0xb57c48,
  birchPale: 0xcfa068,
  ebonyBoard: 0x261a14,

  // Stretched hide soundboard & bone/ivory fittings
  hideLight: 0xe8d5b0,
  hideWarm: 0xd9bf91,
  hideRim: 0xc2a16e,
  boneIvory: 0xf2ead8,
  boneShade: 0xd6cab2,
  cavityDark: 0x1a110c,

  // Ceremonial steppe lacquer, crimson silk & turquoise accent
  crimsonSilk: 0x9c262b,
  crimsonDeep: 0x6e181c,
  turquoiseBead: 0x358c8a,

  // Forged brass, copper studs & horsehair strings
  brassBright: 0xdeb654,
  brassMid: 0xb08735,
  copperStud: 0xc46b3b,
  ironPin: 0x3e444d,
  horsehair: 0xf5f2e8,
  horsehairShade: 0xd9d2c0,
});

function drawConnectedLine(g, x0, y0, z0, x1, y1, z1, col, mat = 'wood') {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1);
  let prevX = Math.round(x0);
  let prevY = Math.round(y0);
  let prevZ = Math.round(z0);
  g.set(prevX, prevY, prevZ, col, mat);
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const nx = Math.round(x0 + (x1 - x0) * t);
    const ny = Math.round(y0 + (y1 - y0) * t);
    const nz = Math.round(z0 + (z1 - z0) * t);
    // Guarantee 6-connectivity along each axis step (no diagonal gaps)
    if (nx !== prevX) {
      g.set(nx, prevY, prevZ, col, mat);
      prevX = nx;
    }
    if (ny !== prevY) {
      g.set(prevX, ny, prevZ, col, mat);
      prevY = ny;
    }
    if (nz !== prevZ) {
      g.set(prevX, prevY, nz, col, mat);
      prevZ = nz;
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  // =========================================================================
  // 1. BOTTOM ENDPIN & FERRULE (y = 0..4, grounded directly at y = 0, no base)
  // =========================================================================
  g.box(CX, 0, CZ, CX, 1, CZ, PAL.ironPin, 'metallic_forged');
  g.box(CX - 1, 1, CZ - 1, CX + 1, 2, CZ + 1, PAL.brassMid, 'metallic_forged');
  g.box(CX - 2, 3, CZ - 2, CX + 2, 4, CZ + 2, PAL.walnutDeep, 'wood');

  // =========================================================================
  // 2. TRAPEZOIDAL HIDE-STRETCHED SOUNDBOX (y = 4..34)
  // =========================================================================
  const boxY0 = 4;
  const boxY1 = 34;
  const zBack = CZ - 4; // 13
  const zFront = CZ + 4; // 21

  for (let y = boxY0; y <= boxY1; y += 1) {
    const t = (y - boxY0) / (boxY1 - boxY0);
    // Classic Morin Khuur trapezoid: wider at bottom (halfW=11), tapering to shoulders (halfW=8)
    const halfW = Math.round(11 - t * 3);
    const x0 = CX - halfW;
    const x1 = CX + halfW;

    // Layered woodgrain side ribs
    const ribCol = (y % 5 === 0) ? PAL.walnutDeep : ((y % 3 === 0) ? PAL.walnutWarm : PAL.cedarRich);
    g.box(x0, y, zBack, x1, y, zFront, ribCol, 'wood');

    // Hollow interior cavity behind front soundboard (keeps recessed sound holes dark & deep)
    if (y >= boxY0 + 2 && y <= boxY1 - 2) {
      g.box(x0 + 2, y, zBack + 2, x1 - 2, y, zFront - 1, PAL.cavityDark, 'wood');
    }

    // Back walnut panel with carved steppe diamond-lattice relief & vertical grain
    if (y >= boxY0 + 1 && y <= boxY1 - 1) {
      for (let x = x0 + 1; x <= x1 - 1; x += 1) {
        const onFrame = x === x0 + 1 || x === x1 - 1 || y === boxY0 + 1 || y === boxY1 - 1;
        const onDiamond = ((Math.abs(x - CX) + Math.abs(y - 19)) % 6 === 0) && !onFrame;
        const backCol = onFrame
          ? PAL.walnutDeep
          : (onDiamond ? PAL.birchHoney : (((x * 3 + y) % 4 === 0) ? PAL.walnutMid : PAL.walnutWarm));
        g.set(x, y, zBack, backCol, 'wood');
        if (onDiamond && (x + y) % 2 === 0) {
          g.set(x, y, zBack - 1, PAL.walnutDeep, 'wood');
        }
      }
    }
    // Carved raised side-rib brass & bone molding studs along left & right ribs
    if (y >= boxY0 + 3 && y <= boxY1 - 3 && y % 3 === 0) {
      g.set(x0 - 1, y, CZ, PAL.brassMid, 'metallic_forged');
      g.set(x1 + 1, y, CZ, PAL.brassMid, 'metallic_forged');
    }

    // Front stretched hide soundboard framed by walnut rim + bone corner purfling
    if (y >= boxY0 + 1 && y <= boxY1 - 1) {
      for (let x = x0 + 1; x <= x1 - 1; x += 1) {
        const distEdge = Math.min(x - (x0 + 1), (x1 - 1) - x, y - (boxY0 + 1), (boxY1 - 1) - y);
        const isBorderKnot = distEdge === 1 && ((x + y) % 2 === 0);
        const hideCol = distEdge === 0
          ? PAL.hideRim
          : (isBorderKnot ? PAL.cedarRich : (((x * 3 + y) % 5 === 0) ? PAL.hideWarm : PAL.hideLight));
        g.set(x, y, zFront, hideCol, 'wood');
      }
      // Subtle bone purfling line along the outer front bezel
      g.set(x0, y, zFront, (y % 4 === 0) ? PAL.copperStud : PAL.walnutDeep, (y % 4 === 0) ? 'metallic_forged' : 'wood');
      g.set(x1, y, zFront, (y % 4 === 0) ? PAL.copperStud : PAL.walnutDeep, (y % 4 === 0) ? 'metallic_forged' : 'wood');
    }
  }

  // Top & bottom beveled walnut rim caps with brass/copper corner tack accents
  g.box(CX - 11, boxY0, zBack, CX + 11, boxY0, zFront, PAL.walnutDeep, 'wood');
  g.box(CX - 8, boxY1, zBack, CX + 8, boxY1, zFront, PAL.walnutDeep, 'wood');
  for (let x = CX - 10; x <= CX + 10; x += 4) {
    g.set(x, boxY0, zFront, PAL.copperStud, 'metallic_forged');
  }
  for (let x = CX - 7; x <= CX + 7; x += 3) {
    g.set(x, boxY1, zFront, PAL.copperStud, 'metallic_forged');
  }
  // Bone corner inlays at all 4 trapezoid vertices
  for (const [bx, by] of [[CX - 11, boxY0 + 1], [CX + 11, boxY0 + 1], [CX - 8, boxY1 - 1], [CX + 8, boxY1 - 1]]) {
    g.set(bx, by, zFront, PAL.boneIvory, 'wood');
  }

  // Carved S-scroll sound holes on left & right of front soundboard (recessed dark openings with gilt rim)
  for (const side of [-1, 1]) {
    const sx = CX + side * 5;
    for (let dy = 0; dy <= 10; dy += 1) {
      const curve = dy < 3 ? -side : (dy > 7 ? side : 0);
      const hx = sx + curve;
      const hy = 15 + dy;
      g.set(hx, hy, zFront, PAL.cavityDark, 'wood');
      g.set(hx + side, hy, zFront, PAL.walnutDeep, 'wood');
    }
    // Round circular sound-hole eyelets at top & bottom of S-scroll
    g.box(sx - side, 15, zFront, sx - side, 16, zFront, PAL.cavityDark, 'wood');
    g.box(sx + side, 24, zFront, sx + side, 25, zFront, PAL.cavityDark, 'wood');
    g.set(sx, 20, zFront, PAL.brassBright, 'metallic_forged');
  }

  // Carved steppe Ulzii cloud-knot rosette medallion on upper soundboard (y = 26..31)
  g.box(CX - 2, 27, zFront, CX + 2, 31, zFront, PAL.crimsonDeep, 'wood');
  g.box(CX - 1, 28, zFront, CX + 1, 30, zFront, PAL.brassBright, 'metallic_forged');
  g.set(CX, 29, zFront, PAL.turquoiseBead, 'wood');
  g.set(CX - 2, 29, zFront, PAL.boneIvory, 'wood');
  g.set(CX + 2, 29, zFront, PAL.boneIvory, 'wood');
  g.set(CX, 27, zFront, PAL.boneIvory, 'wood');
  g.set(CX, 31, zFront, PAL.boneIvory, 'wood');

  // Horn & brass-bound tailpiece anchored at lower front rim (y = 5..10, z = zFront + 1)
  g.box(CX - 2, 5, zFront + 1, CX + 2, 8, zFront + 1, PAL.ebonyBoard, 'wood');
  g.box(CX - 2, 5, zFront + 1, CX + 2, 5, zFront + 1, PAL.brassMid, 'metallic_forged');
  g.box(CX - 1, 9, zFront + 1, CX + 1, 10, zFront + 1, PAL.boneShade, 'wood');

  // Carved pale bone bridge resting on the hide soundboard (y = 14..16, z = zFront + 1..zFront + 2)
  g.box(CX - 3, 14, zFront + 1, CX + 3, 15, zFront + 1, PAL.boneShade, 'wood');
  g.box(CX - 2, 15, zFront + 2, CX + 2, 15, zFront + 2, PAL.boneIvory, 'wood');

  // =========================================================================
  // 3. NECK HEEL COLLAR, SLENDER NECK & ROSEWOOD FINGERBOARD (y = 35..73)
  // =========================================================================
  // Sculpted neck-heel transition collar + brass ferrule ring
  g.box(CX - 3, 34, CZ - 2, CX + 3, 36, CZ + 2, PAL.walnutDeep, 'wood');
  g.box(CX - 3, 35, CZ - 2, CX + 3, 35, CZ + 2, PAL.brassBright, 'metallic_forged');

  // Main slender wooden neck shaft + ebony/rosewood fingerboard
  for (let y = 37; y <= 73; y += 1) {
    const neckCol = (y % 6 === 0) ? PAL.walnutMid : ((y % 2 === 0) ? PAL.birchHoney : PAL.cedarRich);
    g.box(CX - 2, y, CZ - 1, CX + 2, y, CZ + 1, neckCol, 'wood');
    // Rounded spine on rear of neck
    g.set(CX, y, CZ - 2, PAL.walnutWarm, 'wood');
    g.set(CX - 1, y, CZ - 2, PAL.walnutDeep, 'wood');
    g.set(CX + 1, y, CZ - 2, PAL.walnutDeep, 'wood');
    // Dark ebony fingerboard on front face (z = CZ + 2)
    g.box(CX - 1, y, CZ + 2, CX + 1, y, CZ + 2, PAL.ebonyBoard, 'wood');
    // Carved bone fret-position markers & brass side-inlay pins along fingerboard
    if (y === 42 || y === 47 || y === 52 || y === 57 || y === 62 || y === 67) {
      g.set(CX, y, CZ + 2, PAL.boneIvory, 'wood');
      g.set(CX - 2, y, CZ + 1, PAL.brassMid, 'metallic_forged');
      g.set(CX + 2, y, CZ + 1, PAL.brassMid, 'metallic_forged');
    }
  }
  // Carved bone nut at top of fingerboard (y = 72..73, z = CZ + 3)
  g.box(CX - 2, 72, CZ + 2, CX + 2, 73, CZ + 3, PAL.boneIvory, 'wood');

  // =========================================================================
  // 4. PEGBOX & DUAL LATERAL CARVED TUNING PEGS (y = 73..81)
  // =========================================================================
  g.box(CX - 2, 73, CZ - 2, CX + 2, 81, CZ + 2, PAL.walnutMid, 'wood');
  // Recessed pegbox slot on front face
  g.box(CX - 1, 74, CZ + 1, CX + 1, 80, CZ + 2, PAL.cavityDark, 'wood');
  // Brass cheek plates on pegbox sides
  g.box(CX - 2, 74, CZ - 1, CX - 2, 80, CZ + 1, PAL.brassMid, 'metallic_forged');
  g.box(CX + 2, 74, CZ - 1, CX + 2, 80, CZ + 1, PAL.brassMid, 'metallic_forged');

  // Lower tuning peg (left side, y = 76) & Upper tuning peg (right side, y = 79)
  // Left peg: spindle through pegbox + fluted handle + bone/brass finial
  g.box(CX - 6, 76, CZ, CX + 1, 76, CZ, PAL.walnutDeep, 'wood');
  g.box(CX - 7, 75, CZ - 1, CX - 6, 77, CZ + 1, PAL.walnutWarm, 'wood');
  g.box(CX - 8, 75, CZ, CX - 8, 77, CZ, PAL.boneIvory, 'wood');
  g.set(CX - 8, 76, CZ, PAL.brassBright, 'metallic_forged');

  // Right peg: spindle through pegbox + fluted handle + bone/brass finial
  g.box(CX - 1, 79, CZ, CX + 6, 79, CZ, PAL.walnutDeep, 'wood');
  g.box(CX + 6, 78, CZ - 1, CX + 7, 80, CZ + 1, PAL.walnutWarm, 'wood');
  g.box(CX + 8, 78, CZ, CX + 8, 80, CZ, PAL.boneIvory, 'wood');
  g.set(CX + 8, 79, CZ, PAL.brassBright, 'metallic_forged');

  // =========================================================================
  // 5. 3D SCULPTED STALLION HORSE-HEAD SCROLL (y = 81..93)
  // =========================================================================
  // Ceremonial crimson-and-gold silk khadag collar wrapped at the horse throat (y = 81..82)
  g.box(CX - 2, 81, CZ - 2, CX + 2, 82, CZ + 2, PAL.crimsonSilk, 'wood');
  g.box(CX - 2, 81, CZ + 2, CX + 2, 81, CZ + 2, PAL.brassBright, 'metallic_forged');
  // Draped silk ribbon tail hanging cleanly down the left side of the pegbox
  g.box(CX - 3, 74, CZ - 2, CX - 3, 81, CZ - 1, PAL.crimsonSilk, 'wood');
  g.set(CX - 3, 73, CZ - 2, PAL.brassBright, 'metallic_forged');

  // Arched stallion neck rising proudly from collar (y = 83..88)
  g.box(CX - 2, 83, CZ - 2, CX + 2, 86, CZ + 2, PAL.cedarRich, 'wood');
  g.box(CX - 2, 87, CZ - 1, CX + 2, 89, CZ + 3, PAL.birchHoney, 'wood');
  // Flowing sculpted dark walnut mane along the back crest (z = CZ - 3..CZ - 1)
  g.box(CX - 1, 82, CZ - 3, CX + 1, 88, CZ - 2, PAL.walnutDeep, 'wood');
  for (let my = 83; my <= 88; my += 1) {
    const mz = CZ - 4 - (my % 2);
    g.set(CX, my, mz, my % 2 === 0 ? PAL.walnutMid : PAL.walnutWarm, 'wood');
    if (my % 2 === 1) {
      g.set(CX - 1, my, CZ - 3, PAL.walnutWarm, 'wood');
      g.set(CX + 1, my, CZ - 3, PAL.walnutWarm, 'wood');
    }
  }
  g.box(CX - 1, 89, CZ - 2, CX + 1, 91, CZ - 1, PAL.walnutDeep, 'wood');

  // Cranium, forehead blaze & pricked stallion ears (y = 89..93)
  g.box(CX - 2, 89, CZ, CX + 2, 91, CZ + 3, PAL.birchHoney, 'wood');
  g.box(CX - 1, 90, CZ + 2, CX + 1, 91, CZ + 4, PAL.birchPale, 'wood');
  // Left & Right pointed pricked ears
  g.box(CX - 2, 92, CZ, CX - 2, 93, CZ + 1, PAL.walnutMid, 'wood');
  g.box(CX + 2, 92, CZ, CX + 2, 93, CZ + 1, PAL.walnutMid, 'wood');
  g.set(CX - 2, 92, CZ + 1, PAL.birchPale, 'wood');
  g.set(CX + 2, 92, CZ + 1, PAL.birchPale, 'wood');

  // Sculpted cheekbones, inlaid amber-gold eyes & tapered forward-projecting muzzle
  g.set(CX - 2, 90, CZ + 3, PAL.brassBright, 'metallic_forged');
  g.set(CX + 2, 90, CZ + 3, PAL.brassBright, 'metallic_forged');
  // Bridge of nose & muzzle tapering toward +Z (z = CZ + 4..CZ + 8)
  g.box(CX - 2, 87, CZ + 3, CX + 2, 89, CZ + 5, PAL.cedarRich, 'wood');
  g.box(CX - 1, 86, CZ + 5, CX + 1, 88, CZ + 7, PAL.birchHoney, 'wood');
  g.box(CX - 1, 85, CZ + 7, CX + 1, 87, CZ + 8, PAL.walnutWarm, 'wood');
  // Carved nostrils & lower jaw with golden bridle bit accent
  g.set(CX - 1, 87, CZ + 8, PAL.cavityDark, 'wood');
  g.set(CX + 1, 87, CZ + 8, PAL.cavityDark, 'wood');
  g.box(CX - 1, 85, CZ + 4, CX + 1, 85, CZ + 6, PAL.walnutMid, 'wood');
  g.set(CX - 2, 86, CZ + 5, PAL.brassBright, 'metallic_forged');
  g.set(CX + 2, 86, CZ + 5, PAL.brassBright, 'metallic_forged');

  // =========================================================================
  // 6. DUAL CONTINUOUS HORSEHAIR STRINGS (tailpiece -> bridge -> nut -> pegs)
  // =========================================================================
  for (const sx of [CX - 1, CX + 1]) {
    // Lower span: tailpiece (y=10, z=zFront+1) to bridge crest (y=15, z=zFront+2)
    drawConnectedLine(g, sx, 10, zFront + 1, sx, 15, zFront + 2, PAL.horsehair, 'wood');
    // Main playing span: bridge crest (y=15, z=zFront+2) to nut (y=73, z=CZ+3)
    drawConnectedLine(g, sx, 15, zFront + 2, sx, 73, CZ + 3, PAL.horsehair, 'wood');
    // Pegbox span: nut into pegbox spindles
    const pegY = sx < CX ? 76 : 79;
    drawConnectedLine(g, sx, 73, CZ + 3, sx, pegY, CZ + 1, PAL.horsehairShade, 'wood');
  }

  // =========================================================================
  // 7. COMPANION ARCHED WILLOW HORSEHAIR BOW (lashed cleanly to right flank)
  // =========================================================================
  // Crimson silk lashing loop tying the bow cleanly to the neck heel at y = 35..36
  g.box(CX + 3, 35, CZ, CX + 11, 36, CZ + 1, PAL.crimsonSilk, 'wood');
  g.box(CX + 6, 35, CZ + 1, CX + 7, 36, CZ + 1, PAL.brassBright, 'metallic_forged');

  // Lower rest clip connecting bow frog cleanly to right soundbox shoulder (y = 10..11)
  g.box(CX + 11, 10, CZ, CX + 14, 11, CZ + 1, PAL.crimsonDeep, 'wood');

  // Curved arched willow bow stick (y = 7..68, gently bowing outward to +X)
  const bowY0 = 7;
  const bowY1 = 68;
  let prevBx = CX + 14;
  let prevBy = bowY0;
  for (let y = bowY0; y <= bowY1; y += 1) {
    const t = (y - bowY0) / (bowY1 - bowY0);
    // Graceful outer arch curving from x = CX+14 -> CX+17 (mid-bow) -> CX+11 (tip)
    const bx = Math.round(CX + 14 - t * 3 + Math.sin(t * Math.PI) * 3.2);
    const stickCol = (y % 4 === 0) ? PAL.walnutWarm : PAL.birchHoney;
    drawConnectedLine(g, prevBx, prevBy, CZ, bx, y, CZ, stickCol, 'wood');
    g.set(bx, y, CZ + 1, PAL.cedarRich, 'wood');
    prevBx = bx;
    prevBy = y;
  }
  // Carved bone & brass bow frog grip at bottom (y = 7..13)
  g.box(CX + 13, 7, CZ - 1, CX + 15, 11, CZ + 1, PAL.walnutDeep, 'wood');
  g.box(CX + 13, 7, CZ, CX + 15, 7, CZ + 1, PAL.brassBright, 'metallic_forged');
  g.box(CX + 12, 11, CZ, CX + 13, 13, CZ + 1, PAL.boneIvory, 'wood');

  // Carved ivory bow tip at top (y = 66..68)
  g.box(CX + 10, 67, CZ, CX + 11, 68, CZ + 1, PAL.boneIvory, 'wood');

  // Taut continuous bow horsehair ribbon from frog (CX+12, 12) to tip (CX+10, 67)
  drawConnectedLine(g, CX + 12, 12, CZ + 1, CX + 10, 67, CZ + 1, PAL.horsehair, 'wood');

  // Remove any floating voxels (should be 0) and run inspection hook
  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  return finish(resolvedId, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
}

export default spec;
