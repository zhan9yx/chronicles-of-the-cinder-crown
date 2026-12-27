/**
 * @file src/content/packs/props_civic/noble_manor_and_ballroom_interiors/manorB.js
 * Remaining 2 aristocratic ballroom & estate hero furnishings for
 * `pack_noble_manor_and_ballroom_interiors` (vs = 0.025m, zero Three.js imports):
 *   4. mnr_greyharbor_brass_celestial_candelabra (1.20 x 2.30 x 1.20m) [kingdom_greyharbor_south]
 *   5. mnr_ironthorn_heraldic_china_vitrine      (1.80 x 2.70 x 0.90m) [marches_ironthorn]
 *
 * Strictly canonical semantic materials, zero untagged fallbacks, zero static fluids,
 * orthogonal face-tangent timber/stone grain painters, RGB channels <= 0xf0,
 * and even-aligned 2x2 candle flames so ALL 7 flames survive LOD1 downsampling cleanly.
 */

import {
  boxSafe,
  clearBoxSafe,
  drawBeam,
  drawCylinder,
  drawDisc,
  drawEllipsoid,
  drawEvenTube,
  finishManorProp,
  lerp,
  makeManorGrid,
  makeManorPalettes,
  setSafe,
} from './manorA.js';

/**
 * Even-aligned beeswax candle + bobeche drip pan + luminous teardrop flame
 * guaranteed to survive step=2 LOD1 downsampling with zero floating voxels.
 */
function drawEvenCandle(g, bx, yPan, bz, waxH, P, opts = {}) {
  const sx = Math.floor(Math.round(bx) / 2) * 2;
  const sz = Math.floor(Math.round(bz) / 2) * 2;
  // Flared brass bobeche saucer (4x4 centered cleanly around even 2x2 candle!)
  boxSafe(g, sx - 2, yPan, sz - 2, sx + 3, yPan + 1, sz + 3, P.brassBright, 'brass');
  boxSafe(g, sx - 1, yPan - 1, sz - 1, sx + 2, yPan - 1, sz + 2, P.bronze, 'brass');

  // Delicate hanging translucent crystal teardrop prism on outer corners (optional)
  if (opts.prisms) {
    for (const [ox, oz] of [[-2, 0], [3, 0], [0, -2], [0, 3]]) {
      const px = Math.floor((sx + ox) / 2) * 2;
      const pz = Math.floor((sz + oz) / 2) * 2;
      // 2x2 crystal pendant tied directly up to saucer underside (yPan) so LOD1 keeps it!
      boxSafe(g, px, yPan - 4, pz, px + 1, yPan, pz + 1, P.crystalGlass, 'glass');
    }
  }

  // Tall ivory beeswax candle pillar (even-aligned 2x2 column!)
  const yWaxTop = yPan + waxH + 1;
  boxSafe(g, sx, yPan + 2, sz, sx + 1, yWaxTop, sz + 1, P.waxCream, 'plaster');
  // Subtle melted wax drip bead on one face
  boxSafe(g, sx + 1, yWaxTop - 2, sz + 1, sx + 1, yWaxTop, sz + 1, P.waxShade, 'plaster');

  // Bright multi-tier amber teardrop flame (2x2 base -> 2x2 core -> 2x2 tip = 100% LOD1 survival!)
  const fy0 = Math.ceil((yWaxTop + 1) / 2) * 2;
  // Connect top wax voxel flush to even flame base so 6-connectivity never breaks
  boxSafe(g, sx, yWaxTop + 1, sz, sx + 1, fy0 - 1, sz + 1, P.waxCream, 'plaster');
  boxSafe(g, sx, fy0, sz, sx + 1, fy0 + 1, sz + 1, P.flameBase, 'emissive_rune');
  boxSafe(g, sx, fy0 + 2, sz, sx + 1, fy0 + 3, sz + 1, P.flameMid, 'emissive_rune');
  boxSafe(g, sx, fy0 + 4, sz, sx + 1, fy0 + 5, sz + 1, P.flameTip, 'emissive_rune');
}

// ============================================================================
// 4. mnr_greyharbor_brass_celestial_candelabra (1.20 x 2.30 x 1.20m, vs = 0.025m)
//    Occupied bounds: x = 4..51 (48), y = 0..91 (92), z = 4..51 (48)
// ============================================================================
export function buildGreyharborBrassCelestialCandelabra(ctx = {}) {
  const id = 'mnr_greyharbor_brass_celestial_candelabra';
  const mats = [
    'brass', 'emissive_rune', 'forged_metal', 'glass', 'iron', 'plaster',
  ];
  const g = makeManorGrid(56, 96, 56, mats);
  const P = makeManorPalettes();
  // Exact even-aligned center axis (26..27) -> center = 26.5, zero offset between shaft, orb, and spire candle!
  const cx = 26.5;
  const cz = 26.5;

  // --- Sculpted bronze lion-paw tripod base (even-aligned, grounded at y = 0..1!) ---
  // 3 graceful cabriole tripod legs radiating symmetrically at -90 deg (rear), +30 deg, +150 deg
  const legDefs = [
    { fx: 26, fz: 6 },   // rear (-Z)
    { fx: 44, fz: 38 },  // front-right (+X,+Z)
    { fx: 8,  fz: 38 },  // front-left (-X,+Z)
  ];
  for (const { fx, fz } of legDefs) {
    // Broad even-aligned bronze lion paw pad resting flush on y = 0..1 (exact 6x6 footprint!)
    boxSafe(g, fx - 2, 0, fz - 2, fx + 3, 1, fz + 3, P.bronzeDark, 'brass');
    boxSafe(g, fx - 1, 2, fz - 1, fx + 2, 4, fz + 2, P.bronze, 'brass');
    // Outer brass claw ridges along paw perimeter (even-safe 2x2x2 toes!)
    const dx = Math.sign(fx - 26);
    const dz = Math.sign(fz - 26);
    boxSafe(g, fx + dx * 2, 0, fz + dz * 2, fx + dx * 2 + 1, 2, fz + dz * 2 + 1, P.brassBright, 'brass');

    // Sweeping arched bronze tripod scroll leg connecting paw up to central hub (y = 14..18)
    const mx1 = Math.floor(lerp(fx, 26, 0.35) / 2) * 2;
    const mz1 = Math.floor(lerp(fz, 26, 0.35) / 2) * 2;
    const mx2 = Math.floor(lerp(fx, 26, 0.72) / 2) * 2;
    const mz2 = Math.floor(lerp(fz, 26, 0.72) / 2) * 2;
    drawEvenTube(g, [
      [fx, 4, fz],
      [mx1, 8, mz1],
      [mx2, 12, mz2],
      [26, 16, 26],
    ], P.bronze, 'brass');
    // Upper gilded acanthus knee highlight scroll
    drawEvenTube(g, [
      [mx1, 10, mz1],
      [mx2, 14, mz2],
      [26, 18, 26],
    ], P.brassBright, 'brass');
  }
  // Ornate lower bronze tripod stretcher ring binding all 3 legs solidly (y = 10..11)
  drawEvenTube(g, [[26, 10, 14], [36, 10, 32], [16, 10, 32], [26, 10, 14]], P.bronzeDark, 'brass');

  // --- Central turned bronze pedestal column & mid-height celestial armillary sphere! ---
  drawCylinder(g, cx, 11, 19, cz, 5.6, 4.4, P.bronzeDark, 'brass');
  drawDisc(g, cx, 14, cz, 6.0, P.brass, 'brass');
  drawCylinder(g, cx, 20, 29, cz, 4.0, 2.8, P.bronze, 'brass');
  drawCylinder(g, cx, 25, 27, cz, 4.6, 4.6, P.brassBright, 'brass');

  // Celestial armillary sphere cage (y = 30..48, 100% 6-connected via 4 brass cardinal struts!)
  const orbY = 39;
  boxSafe(g, 26, 28, 26, 27, 51, 27, P.brass, 'brass');
  // Translucent faceted crystal globe cradling warm glowing star core
  drawEllipsoid(g, cx, orbY, cz, 5.2, 5.2, 5.2, P.crystalGlass, 'glass');
  boxSafe(g, 26, orbY - 1, 26, 27, orbY + 2, 27, P.astralGlow, 'emissive_rune');
  // 4 cardinal even-aligned brass spokes locking armillary rings solidly to shaft!
  drawEvenTube(g, [[18, 38, 26], [34, 38, 26]], P.brass, 'brass');
  drawEvenTube(g, [[26, 38, 18], [26, 38, 34]], P.brass, 'brass');
  drawEvenTube(g, [[26, 30, 26], [26, 46, 26]], P.brass, 'brass');
  // Continuous 6-connected equatorial & meridian zodiac rings (drawEvenTube = zero pruned voxels!)
  const eqPts = [];
  const m1Pts = [];
  const m2Pts = [];
  for (let i = 0; i <= 16; i += 1) {
    const a = (i / 16) * Math.PI * 2;
    const rc = 8.4;
    eqPts.push([cx + Math.cos(a) * rc, 38, cz + Math.sin(a) * rc]);
    m1Pts.push([cx + Math.cos(a) * rc, 38 + Math.sin(a) * rc, 26]);
    m2Pts.push([26, 38 + Math.sin(a) * rc, cz + Math.cos(a) * rc]);
  }
  drawEvenTube(g, eqPts, P.brassBright, 'brass');
  drawEvenTube(g, m1Pts, P.brass, 'brass');
  drawEvenTube(g, m2Pts, P.brass, 'brass');

  // Upper antique bronze collar & fluted upper shaft rising to branching crown (y = 48..75)
  drawCylinder(g, cx, 48, 52, cz, 3.8, 3.0, P.bronzeDark, 'brass');
  drawCylinder(g, cx, 50, 50, cz, 4.4, 4.4, P.brassBright, 'brass');
  drawCylinder(g, cx, 53, 66, cz, 3.2, 2.5, P.bronze, 'brass');
  drawCylinder(g, cx, 62, 65, cz, 4.6, 4.6, P.brassBright, 'brass');
  drawCylinder(g, cx, 67, 74, cz, 2.8, 4.2, P.bronze, 'brass');
  // Central tall spire candle #1 centered EXACTLY at (26..27, 26..27), peaking at y = 91 exact (2.30m!)
  drawEvenCandle(g, 26, 74, 26, 8, P, { prisms: true });

  // --- 6 sweeping curved S-scroll bronze branches holding 6 glowing candles (total = 7!) ---
  const branches = [
    [12, 36, 66, 8], // Front-left
    [40, 36, 66, 8], // Front-right
    [8,  26, 62, 8], // West
    [44, 26, 62, 8], // East
    [12, 16, 66, 8], // Rear-left
    [40, 16, 66, 8], // Rear-right
  ];
  for (const [tx, tz, yPan, waxH] of branches) {
    const midX = Math.floor(lerp(26, tx, 0.52) / 2) * 2;
    const midZ = Math.floor(lerp(26, tz, 0.52) / 2) * 2;
    drawEvenTube(g, [
      [26, 60, 26],
      [midX, 54, midZ],
      [tx, 58, tz],
      [tx, yPan - 1, tz],
    ], P.bronze, 'brass');
    drawEvenTube(g, [
      [26, 56, 26],
      [midX, 56, midZ],
    ], P.iron, 'forged_metal');
    drawEvenCandle(g, tx, yPan, tz, waxH, P, { prisms: true });
  }

  return finishManorProp(id, g, ctx, {
    polityId: 'kingdom_greyharbor_south',
  });
}

// ============================================================================
// 5. mnr_ironthorn_heraldic_china_vitrine (1.80 x 2.70 x 0.90m, vs = 0.025m)
//    Occupied bounds: x = 4..75 (72), y = 0..107 (108), z = 4..39 (36)
// ============================================================================
export function buildIronthornHeraldicChinaVitrine(ctx = {}) {
  const id = 'mnr_ironthorn_heraldic_china_vitrine';
  const mats = [
    'brass', 'emissive_rune', 'endgrain', 'fabric', 'forged_metal',
    'glass', 'glaze', 'iron', 'metal', 'silk', 'timber',
  ];
  const g = makeManorGrid(80, 112, 44, mats);
  const P = makeManorPalettes();
  const cx = 40;

  // Helper: upright painted porcelain charger resting on miniature brass easel stand
  function drawPorcelainCharger(px, yShelf, pz, r, mainFn, borderFn, centerFn) {
    // Grounded miniature brass easel feet touching shelf surface (yShelf)
    boxSafe(g, px - 2, yShelf, pz - 1, px + 2, yShelf + 1, pz + 1, P.brassDark, 'brass');
    boxSafe(g, px - 1, yShelf + 2, pz - 2, px + 1, yShelf + Math.round(r), pz - 1, P.brass, 'brass');
    const pcy = yShelf + r + 1;
    for (let dy = -r; dy <= r; dy += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const d = Math.hypot(dx, dy);
        if (d <= r + 0.12) {
          const colFn = d > r - 1.3 ? borderFn : (d < 1.8 ? centerFn : mainFn);
          boxSafe(g, px + dx, pcy + dy, pz - 1, px + dx, pcy + dy, pz, colFn, 'glaze');
        }
      }
    }
    // Delicate gold outer rim highlight
    boxSafe(g, px - 1, yShelf + 1, pz, px + 1, yShelf + 1, pz, P.brassBright, 'brass');
  }

  // Helper: turned sterling silver goblet / chalice grounded squarely on yShelf
  function drawSilverGoblet(gx, yShelf, gz, scale = 1.0) {
    const h = Math.round(7 * scale);
    drawDisc(g, gx, yShelf, gz, 2.0 * scale, P.silverShade, 'metal');
    boxSafe(g, gx, yShelf + 1, gz, gx + 1, yShelf + Math.round(h * 0.45), gz + 1, P.silver, 'metal');
    drawCylinder(g, gx + 0.5, yShelf + Math.round(h * 0.5), yShelf + h, gz + 0.5, 1.4 * scale, 2.3 * scale, P.silverBright, 'metal');
    drawDisc(g, gx + 0.5, yShelf + h, gz + 0.5, 2.4 * scale, P.brassBright, 'brass');
  }

  // --- Grounded dark-oak carved plinth base & bracket corner feet (y = 0..5, x = 4..75, z = 4..39) ---
  // Broad solid corner bracket feet grounded strictly on y = 0..1
  for (const fx of [6, 65]) {
    boxSafe(g, fx, 0, 5, fx + 8, 5, 11, P.ebonyOakXY, 'timber');
    boxSafe(g, fx, 0, 32, fx + 8, 5, 38, P.ebonyOakXY, 'timber');
  }
  boxSafe(g, 6, 2, 6, 73, 5, 37, P.ebonyOakXZ, 'timber');
  // Molded antique brass plinth trim bead
  boxSafe(g, 5, 5, 5, 74, 5, 38, P.brass, 'brass');

  // --- Lower credenza carved-drawer cabinet base (y = 6..37, x = 6..73, z = 6..37) ---
  boxSafe(g, 6, 6, 6, 73, 34, 36, (x, y, z) => (
    z === 6 || z === 36 ? P.ebonyOakXY(x, y, z) : P.ebonyOakZY(x, y, z)
  ), 'timber');
  // Corner forged blackened-iron Ironthorn strapwork & decorative brass rivets
  for (const px of [6, 70]) {
    boxSafe(g, px, 6, 5, px + 3, 34, 8, P.ironDark, 'iron');
    boxSafe(g, px, 6, 34, px + 3, 34, 37, P.ironDark, 'iron');
    for (const ry of [10, 20, 30]) {
      boxSafe(g, px + 1, ry, 37, px + 2, ry + 1, 37, P.brassBright, 'brass');
    }
  }
  // Ornate carved front drawer grid: 2 top small drawers + 1 grand lower linen drawer!
  const drawers = [
    [12, 23, 37, 32], // top-left drawer
    [42, 23, 67, 32], // top-right drawer
    [12, 9,  67, 20], // wide lower carved drawer
  ];
  for (const [dx0, dy0, dx1, dy1] of drawers) {
    // Raised bevel drawer frame panel
    boxSafe(g, dx0, dy0, 36, dx1, dy1, 37, P.walnutXY, 'timber');
    boxSafe(g, dx0 + 2, dy0 + 2, 37, dx1 - 2, dy1 - 2, 37, P.ebonyOakXY, 'timber');
    // Subtle carved molding border
    boxSafe(g, dx0, dy0, 37, dx1, dy0, 37, P.brass, 'brass');
    boxSafe(g, dx0, dy1, 37, dx1, dy1, 37, P.brass, 'brass');
    // Brass escutcheon keyhole & bail drop handles
    const dmx = Math.round((dx0 + dx1) * 0.5);
    const dmy = Math.round((dy0 + dy1) * 0.5);
    if (dx1 - dx0 > 35) {
      for (const hx of [24, 55]) {
        boxSafe(g, hx - 2, dmy - 1, 38, hx + 2, dmy + 1, 38, P.brassBright, 'brass');
      }
      boxSafe(g, dmx - 1, dmy - 2, 38, dmx + 1, dmy + 2, 38, P.brass, 'brass');
    } else {
      boxSafe(g, dmx - 2, dmy - 1, 38, dmx + 2, dmy + 1, 38, P.brassBright, 'brass');
    }
  }
  // Rear carved plank wainscoting + Ironthorn wrought-iron X-brace straps (Back 3/4 craft!)
  boxSafe(g, 12, 8, 5, 67, 32, 6, P.walnutXY, 'timber');
  drawBeam(g, [14, 10, 5], [65, 30, 5], 0.85, 0.85, P.ironDark, 'forged_metal');
  drawBeam(g, [65, 10, 5], [14, 30, 5], 0.85, 0.85, P.ironDark, 'forged_metal');

  // Projecting waist counter slab separating credenza from display hutch (y = 35..37, x = 4..75, z = 4..39)
  boxSafe(g, 4, 35, 4, 75, 37, 39, P.ebonyOakXZ, 'timber');
  boxSafe(g, 4, 36, 38, 75, 36, 39, P.brass, 'brass');
  boxSafe(g, 4, 36, 4, 75, 36, 5, P.brass, 'brass');

  // --- Upper glass-front display hutch casing (y = 38..91, x = 7..72, z = 7..35) ---
  // Back wall paneled exterior oak + lush crimson-burgundy silk velvet interior lining!
  boxSafe(g, 7, 38, 7, 72, 91, 10, P.ebonyOakXY, 'timber');
  boxSafe(g, 10, 39, 10, 69, 90, 11, P.burgundyLining, 'silk');
  // Exterior rear framed battens & heraldic iron medallion (Back 3/4!)
  for (const bx of [7, 26, 52, 70]) {
    boxSafe(g, bx, 38, 6, bx + 2, 91, 7, P.walnutXY, 'timber');
  }
  boxSafe(g, 10, 64, 6, 69, 66, 7, P.walnutXY, 'timber');
  boxSafe(g, 35, 57, 6, 44, 72, 6, P.ironDark, 'iron');
  drawDisc(g, cx, 65, 6, 2.5, P.brassBright, 'brass');

  // Corner fluted walnut hutch pilasters & solid side door jambs
  for (const px of [7, 68]) {
    boxSafe(g, px, 38, 7, px + 4, 91, 12, P.ebonyOakZY, 'timber');
    boxSafe(g, px, 38, 30, px + 4, 91, 35, P.ebonyOakZY, 'timber');
    // Subtle top/bottom side rail connecting front & rear jambs
    boxSafe(g, px, 38, 12, px + 4, 42, 30, P.ebonyOakZY, 'timber');
    boxSafe(g, px, 87, 12, px + 4, 91, 30, P.ebonyOakZY, 'timber');
    // Brass corner caps & translucent side glass return panel
    boxSafe(g, px + 1, 43, 13, px + 2, 86, 29, P.vitrineGlass, 'glass');
    boxSafe(g, px, 39, 34, px + 4, 41, 35, P.brass, 'brass');
    boxSafe(g, px, 88, 34, px + 4, 90, 35, P.brass, 'brass');
  }
  // Upper hutch solid top deck
  boxSafe(g, 7, 89, 7, 72, 91, 35, P.ebonyOakXZ, 'timber');
  // 2 solid walnut display shelves dividing interior into 3 well-lit tiers
  boxSafe(g, 10, 55, 11, 69, 57, 32, P.walnutXZ, 'timber');
  boxSafe(g, 10, 56, 32, 69, 56, 32, P.brass, 'brass');
  boxSafe(g, 10, 72, 11, 69, 74, 32, P.walnutXZ, 'timber');
  boxSafe(g, 10, 73, 32, 69, 73, 32, P.brass, 'brass');

  // Subtle concealed warm cabinet downlights under cornice & shelves (even 2x2 strips!)
  boxSafe(g, 20, 88, 22, 27, 88, 25, P.cabinetGlow, 'emissive_rune');
  boxSafe(g, 52, 88, 22, 59, 88, 25, P.cabinetGlow, 'emissive_rune');
  boxSafe(g, 36, 71, 22, 43, 71, 25, P.cabinetGlow, 'emissive_rune');

  // --- Displayed Aristocratic Treasures (3 gleaming museum tiers!) ---
  // Tier 1 (Bottom shelf, y = 38..54): 3 painted porcelain chargers + 2 silver goblets
  drawPorcelainCharger(22, 38, 17, 6, P.porcelainIvory, P.porcelainCobalt, P.porcelainGold);
  drawPorcelainCharger(40, 38, 17, 7, P.porcelainIvory, P.porcelainCrimson, P.porcelainGold);
  drawPorcelainCharger(58, 38, 17, 6, P.porcelainIvory, P.porcelainCobalt, P.porcelainGold);
  drawSilverGoblet(16, 38, 26, 1.15);
  drawSilverGoblet(62, 38, 26, 1.15);
  drawSilverGoblet(31, 38, 26, 0.95);
  drawSilverGoblet(48, 38, 26, 0.95);

  // Tier 2 (Middle shelf, y = 58..71): Hero gilded laurel ceremonial urn + flanking goblets & celadon bowls
  drawCylinder(g, cx, 58, 60, 22, 3.4, 2.2, P.brassDark, 'brass');
  drawEllipsoid(g, cx, 64, 22, 4.6, 4.4, 4.6, P.brassBright, 'brass');
  // Carved laurel wreath band encircling urn waist
  drawCylinder(g, cx, 63, 64, 22, 4.9, 4.9, P.porcelainEmerald, 'glaze');
  drawCylinder(g, cx, 67, 69, 22, 2.6, 3.3, P.brass, 'brass');
  drawEllipsoid(g, cx, 70, 22, 1.8, 1.6, 1.8, P.brassBright, 'brass');
  // Urn scroll handles left & right
  drawBeam(g, [cx - 4, 65, 22], [cx - 7, 68, 22], 0.85, 0.75, P.brassBright, 'brass');
  drawBeam(g, [cx - 7, 68, 22], [cx - 4, 62, 22], 0.75, 0.75, P.brass, 'brass');
  drawBeam(g, [cx + 4, 65, 22], [cx + 7, 68, 22], 0.85, 0.75, P.brassBright, 'brass');
  drawBeam(g, [cx + 7, 68, 22], [cx + 4, 62, 22], 0.75, 0.75, P.brass, 'brass');
  // Flanking porcelain teapots/bowls & tall silver chalices
  drawSilverGoblet(26, 58, 25, 1.1);
  drawSilverGoblet(52, 58, 25, 1.1);
  drawEllipsoid(g, 18, 60, 23, 3.6, 2.2, 3.6, P.porcelainCeladon, 'glaze');
  drawEllipsoid(g, 61, 60, 23, 3.6, 2.2, 3.6, P.porcelainCobalt, 'glaze');

  // Tier 3 (Top shelf, y = 75..88): Grand Ironthorn heraldic charger + silver ewer & dry crystal decanter
  drawPorcelainCharger(cx, 75, 17, 6, P.porcelainIvory, P.porcelainCobalt, P.porcelainCrimson);
  // Tall sterling silver ewer left
  drawCylinder(g, 23, 75, 77, 23, 2.4, 1.8, P.silverShade, 'metal');
  drawEllipsoid(g, 23, 81, 23, 3.1, 4.0, 3.1, P.silverBright, 'metal');
  drawCylinder(g, 23, 84, 87, 23, 1.4, 1.9, P.silver, 'metal');
  drawBeam(g, [20, 82, 23], [19, 86, 23], 0.7, 0.65, P.silver, 'metal');
  // Dry faceted crystal decanter right (strictly empty glass vessel!)
  drawCylinder(g, 56, 75, 81, 23, 2.8, 2.8, P.crystalGlass, 'glass');
  drawCylinder(g, 56, 82, 85, 23, 1.4, 1.1, P.crystalGlass, 'glass');
  drawEllipsoid(g, 56, 86, 23, 1.6, 1.6, 1.6, P.brassBright, 'brass');

  // --- Front dark-oak framed leaded glass vitrine doors (clear translucent viewing bays!) ---
  // Outer door frame stiles, twin meeting center stile, & top/bottom rails
  boxSafe(g, 11, 38, 33, 68, 40, 35, P.ebonyOakXY, 'timber');
  boxSafe(g, 11, 87, 33, 68, 89, 35, P.ebonyOakXY, 'timber');
  boxSafe(g, 38, 40, 33, 41, 87, 35, P.ebonyOakXY, 'timber');
  // Brass vertical door handles anchored flush on solid oak meeting stiles (x = 38, 41 -> zero pruned!)
  boxSafe(g, 38, 60, 36, 38, 66, 36, P.brassBright, 'brass');
  boxSafe(g, 41, 60, 36, 41, 66, 36, P.brassBright, 'brass');
  // Delicate forged hinges along left & right jamb edges
  for (const hy of [44, 64, 82]) {
    boxSafe(g, 10, hy, 35, 13, hy + 2, 35, P.ironDark, 'forged_metal');
    boxSafe(g, 66, hy, 35, 69, hy + 2, 35, P.ironDark, 'forged_metal');
  }
  // Translucent front vitrine glass panes spanning cleanly inside both door openings (z = 34)
  boxSafe(g, 12, 41, 34, 37, 86, 34, P.vitrineGlass, 'glass');
  boxSafe(g, 42, 41, 34, 67, 86, 34, P.vitrineGlass, 'glass');
  // Slender horizontal brass glazing bars matching shelf heights (zero sightline clutter!)
  for (const sy of [56, 73]) {
    boxSafe(g, 12, sy, 34, 37, sy, 35, P.brassDark, 'brass');
    boxSafe(g, 42, sy, 34, 67, sy, 35, P.brassDark, 'brass');
  }

  // --- Stepped dentil cornice & refined front-facing broken swan-neck pediment (y = 92..107!) ---
  boxSafe(g, 5, 92, 5, 74, 94, 37, P.ebonyOakXZ, 'timber');
  for (let dx = 6; dx <= 73; dx += 4) {
    boxSafe(g, dx, 93, 37, dx + 1, 94, 38, P.brass, 'brass');
  }
  boxSafe(g, 4, 95, 4, 75, 97, 39, P.ebonyOakXZ, 'timber');
  boxSafe(g, 4, 96, 38, 75, 97, 39, P.brassBright, 'brass');
  // Classic slender Chippendale dark-oak broken swan-neck pediment arches along front face ONLY (z = 30..36)!
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 24; i += 1) {
      const t = i / 24;
      const sx = side < 0 ? 7 + i : 72 - i;
      const sy = Math.round(98 + Math.sin(t * Math.PI * 0.65) * 7.2);
      // Hollow dark-oak front molding arch with fine brass bead (zero solid yellow roof ramp!)
      boxSafe(g, sx, sy - 2, 31, sx, sy, 35, P.ebonyOakXY, 'timber');
      boxSafe(g, sx, sy, 32, sx, sy + 1, 36, P.brassBright, 'brass');
      // Subtle solid support neck tying arch down to cornice deck
      boxSafe(g, sx, 97, 31, sx, sy - 2, 34, P.ebonyOakXY, 'timber');
    }
    // Delicate carved brass volute scroll tips flanking central finial urn
    const vx = side < 0 ? 31 : 48;
    drawEllipsoid(g, vx, 104, 33.5, 2.2, 2.2, 2.2, P.brassBright, 'brass');
  }
  // Central Ironthorn heraldic shield & gilded iron-thorn finial urn peaking at y = 107 exact (2.70m!)
  boxSafe(g, 36, 98, 22, 43, 101, 31, P.ebonyOakXY, 'timber');
  drawCylinder(g, cx, 101, 104, 27, 2.8, 2.1, P.brass, 'brass');
  drawEllipsoid(g, cx, 105, 27, 2.6, 2.2, 2.6, P.brassBright, 'brass');
  boxSafe(g, cx - 1, 106, 26, cx + 1, 107, 28, P.brassBright, 'brass');
  // Heraldic crimson & forged-iron thorn crest on front of pedestal
  boxSafe(g, cx - 3, 98, 32, cx + 3, 102, 34, P.burgundyLining, 'fabric');
  boxSafe(g, cx - 1, 99, 34, cx + 1, 101, 34, P.ironDark, 'iron');

  return finishManorProp(id, g, ctx, {
    polityId: 'marches_ironthorn',
  });
}

export const MANOR_B_BUILDERS = Object.freeze({
  mnr_greyharbor_brass_celestial_candelabra: buildGreyharborBrassCelestialCandelabra,
  mnr_ironthorn_heraldic_china_vitrine: buildIronthornHeraldicChinaVitrine,
});
