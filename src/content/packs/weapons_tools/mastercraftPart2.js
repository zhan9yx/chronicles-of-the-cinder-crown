/**
 * @file src/content/packs/weapons_tools/mastercraftPart2.js
 * Session 2 Wave 13 Carbon-09 V3 Mastercraft Part 2/2 (remaining 15 entries -> 30/30 full-pack V3 completion
 * of `pack_c2_weapons_tools_instruments`):
 *  - 3 Playable Ethnic Musical Instruments (`morin_khuur`, `pearl_concertina`, `polyphonic_hurdy_gurdy`)
 *  - 6 Daily Artisan Workshop Tools (`frame_saw`, `tongs_crosspeen_set`, `brass_herb_shears`,
 *    `compass_geode_pick`, `carved_oak_oven_peel`, `archimedes_hand_drill`)
 *  - 6 Six-Polity Cultural Signature Weapons & Shield (`flanged_sun_mace`, `twin_crescent_glaive`,
 *    `bearded_breach_axe`, `compass_brass_buckler`, `wolfhead_recurved_chakram_whip`, `starchart_scribe_rapier`)
 *
 * Strict hygiene:
 *  - Zero smooth Three.js primitives or smooth geometry tokens, zero middle-dot characters, zero Unicode emoji
 *  - 100% preservation of polymorphic base class, rig grip/stow sockets, equipmentMeta, and budgetVariant
 *  - 100% 6-connected single-component integrity (`0 DISCONNECTED`)
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import {
  finish,
  grid,
  paint,
  strand,
  upgrade,
} from '../../../core/VoxelV3SurfaceCraft.js';

const MAT_MATTE = 1;
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_rune';

function qPaint(kind, baseHex, qx = 2, qy = 2, qz = 2) {
  const fn = paint(kind, baseHex);
  return (x, y, z) =>
    fn(
      Math.floor(x / qx) * qx,
      Math.floor(y / qy) * qy,
      Math.floor(z / qz) * qz
    );
}

const P = {
  // Metals (`metal` strictly reserved for metallic surfaces)
  steelMirror: qPaint('metal', 0xe5eef7, 2, 3, 2),
  steelBright: qPaint('metal', 0xc2cfdc, 2, 3, 2),
  steelMid: qPaint('metal', 0x8291a3, 2, 3, 2),
  steelDark: qPaint('metal', 0x454f5e, 2, 3, 2),
  ironBlack: qPaint('metal', 0x292f38, 2, 3, 2),
  starSilver: qPaint('metal', 0xc6e4f7, 2, 3, 2),
  emeraldSilver: qPaint('metal', 0xcde6dd, 2, 3, 2),
  brassGilt: qPaint('metal', 0xf2c65e, 2, 2, 2),
  brassMain: qPaint('metal', 0xcd993c, 2, 2, 2),
  brassAged: qPaint('metal', 0x8f6726, 2, 2, 2),
  bronzeWarm: qPaint('metal', 0xb87d3e, 2, 2, 2),
  bronzePatina: qPaint('metal', 0x4a7a6a, 2, 2, 2),

  // Hardwoods (`timber`)
  walnutDark: qPaint('timber', 0x4a301f, 2, 3, 2),
  walnutMid: qPaint('timber', 0x6e472d, 2, 3, 2),
  hickory: qPaint('timber', 0x8c613c, 2, 3, 2),
  whiteOak: qPaint('timber', 0xb88b56, 2, 3, 2),
  oakToast: qPaint('timber', 0x916739, 2, 3, 2),
  sandalwood: qPaint('timber', 0x693123, 2, 3, 2),
  mahogany: qPaint('timber', 0x733227, 2, 3, 2),
  spruceTop: qPaint('timber', 0xdfc18e, 2, 3, 2),
  ironbirch: qPaint('timber', 0x755234, 2, 3, 2),
  ebony: qPaint('timber', 0x241f22, 2, 3, 2),

  // Leather, parchment, pearl, bone, cord & gems
  leatherCrimson: qPaint('silk', 0x7c2522, 2, 2, 2),
  leatherBurgundy: qPaint('silk', 0x4d1716, 2, 2, 2),
  leatherBrown: qPaint('silk', 0x593a27, 2, 2, 2),
  leatherTan: qPaint('silk', 0x8c623f, 2, 2, 2),
  leatherMoss: qPaint('silk', 0x315741, 2, 2, 2),
  leatherNavy: qPaint('silk', 0x2a394d, 2, 2, 2),
  bellowsBlue: qPaint('silk', 0x314a66, 2, 2, 2),
  hempCord: qPaint('thatch', 0xc9b382, 2, 2, 2),
  horsehair: qPaint('silk', 0xebe4d3, 1, 3, 1),
  goatSkin: qPaint('plaster', 0xe5d6b8, 3, 3, 3),
  motherOfPearl: qPaint('glaze', 0xdceef2, 2, 2, 2),
  boneIvory: qPaint('ashlar', 0xf0e9d8, 2, 2, 2),
  turquoise: qPaint('glaze', 0x3ba896, 2, 2, 2),
  rubyBearing: paint('glaze', 0xd93848),

  // Emissive accents
  glowTurquoise: paint('glaze', 0x8cf7e0),
  glowCyan: paint('glaze', 0x92f0ff),
  glowAmber: paint('glaze', 0xffa63b),
  glowSunGold: paint('glaze', 0xffe680),
  glowEmerald: paint('glaze', 0x8ef7c2),
  glowCrimson: paint('glaze', 0xff6652),
  glowAstral: paint('glaze', 0xb3dcff),
};

function clampCoord(v, lo, hi) {
  const n = Math.round(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function turnStack(g, cx, cz, profile, color, mat = MAT_MATTE) {
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    for (let y = y0; y <= y1; y += 1) {
      const r = r0 + ((r1 - r0) * (y - y0)) / Math.max(1, y1 - y0);
      g.ellipsoid(cx, y, cz, r, 0.65, r, color, mat);
    }
  }
}

function sweepLimb(g, pts, color, mat = MAT_MATTE) {
  for (let i = 1; i < pts.length; i += 1) {
    const [x0, y0, z0, rx0, ry0, rz0] = pts[i - 1];
    const [x1, y1, z1, rx1, ry1, rz1] = pts[i];
    const steps = Math.max(
      1,
      Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)))
    );
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      g.ellipsoid(
        x0 + (x1 - x0) * t,
        y0 + (y1 - y0) * t,
        z0 + (z1 - z0) * t,
        rx0 + (rx1 - rx0) * t,
        ry0 + (ry1 - ry0) * t,
        rz0 + (rz1 - rz0) * t,
        color,
        mat
      );
    }
  }
}

function pruneSingleComponent(g) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
}

function finalizeGear(id, g, ctx) {
  pruneSingleComponent(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * GROUP C (PART 2): 3 CLASSICAL MULTI-CIVILIZATION MUSICAL INSTRUMENTS
 * ========================================================================== */

/**
 * 1. c2_wep_inst_steppe_carved_morin_khuur (金帐精雕檀木马头琴)
 * Trapezoidal sandalwood & brass-bound soundbox with goatskin soundboard, turquoise cloud-scroll
 * soundholes, carved reared stallion horsehead scroll, twin horsehair strings, and arched rosewood
 * bow resting across the bridge & strings in a 100% 6-connected single component.
 */
function buildSteppeCarvedMorinKhuur(id, ctx) {
  const vs = 0.0070;
  const g = grid(74, 146, 30, vs);
  const cx = 34;
  const cz = 14;

  // Carved bronze & sandalwood steppe endpin foot (y = 2..8)
  turnStack(g, cx, cz, [[2, 2.2], [5, 3.4], [8, 2.6]], P.brassAged, MAT_METAL);

  // Trapezoidal sandalwood resonator box (y = 8..48, wider at bottom +/-15, tapering to +/-11 at top)
  for (let y = 8; y <= 48; y += 1) {
    const t = (y - 8) / 40;
    const halfW = Math.round(15.5 - t * 4.2);
    const halfD = 5;
    for (let z = cz - halfD; z <= cz + halfD; z += 1) {
      for (let x = cx - halfW; x <= cx + halfW; x += 1) {
        const onSide = x === cx - halfW || x === cx + halfW || y <= 9 || y >= 47;
        const onCornerBrass =
          (y <= 12 || y >= 44) && Math.abs(x - cx) >= halfW - 3 && (z === cz - halfD || z === cz + halfD);
        if (onCornerBrass) {
          g.set(x, y, z, P.brassMain(x, y, z), MAT_METAL);
        } else if (z === cz + halfD && !onSide) {
          // Goatskin / spruce front soundboard with traditional steppe cloud-scroll f-holes
          const fHole =
            (Math.abs(Math.abs(x - cx) - 7) <= 1 && y >= 18 && y <= 36) ||
            (Math.abs(Math.abs(x - cx) - 5) <= 1 && (y === 18 || y === 36));
          g.set(
            x,
            y,
            z,
            fHole ? shadeColorHex(0x2b1710, 0.85) : P.goatSkin(x, y, z),
            MAT_MATTE
          );
        } else {
          g.set(x, y, z, onSide ? P.ebony(x, y, z) : P.sandalwood(x, y, z), MAT_MATTE);
        }
      }
    }
  }
  // Turquoise rosette medallion inlaid on upper soundboard
  g.ellipsoid(cx, 40, cz + 5, 2.6, 2.6, 1.1, P.turquoise, MAT_MATTE);
  g.set(cx, 40, cz + 6, P.glowTurquoise(cx, 40, cz + 6), MAT_GLOW);

  // Tall sandalwood & leather-wrapped neck + ebony fingerboard (y = 48..112)
  for (let y = 48; y <= 112; y += 1) {
    const isGrip = y >= 68 && y <= 92;
    g.box(cx - 2, y, cz - 2, cx + 2, y, cz + 1, isGrip ? P.leatherCrimson : P.sandalwood, MAT_MATTE);
    g.box(cx - 2, y, cz + 2, cx + 2, y, cz + 3, P.ebony, MAT_MATTE);
    if (y === 68 || y === 92) {
      g.box(cx - 3, y, cz - 3, cx + 3, y, cz + 3, P.brassMain, MAT_METAL);
    }
  }

  // Pegbox (y = 112..123) with twin lateral carved rosewood/brass tuning pegs
  g.box(cx - 3, 112, cz - 3, cx + 3, 123, cz + 3, P.sandalwood, MAT_MATTE);
  for (const [py, sx] of [[115, -1], [120, 1]]) {
    strand(g, [[cx, py, cz], [cx + sx * 10, py, cz]], P.ebony, 1.3, MAT_MATTE);
    g.ellipsoid(cx + sx * 10, py, cz, 1.8, 2.2, 1.8, P.brassGilt, MAT_METAL);
  }

  // 3D Sculpted Stallion Horsehead Scroll (y = 123..142, arching forward toward +Z!)
  sweepLimb(
    g,
    [
      [cx, 123, cz, 3.2, 2.5, 3.4],
      [cx, 130, cz + 1, 3.0, 3.0, 3.8],
      [cx, 136, cz + 4, 2.8, 2.8, 4.2],
      [cx, 133, cz + 9, 2.2, 2.2, 3.0],
      [cx, 131, cz + 12, 1.8, 1.8, 2.0],
    ],
    P.sandalwood,
    MAT_MATTE
  );
  // Flowing carved mane down back of stallion neck (-Z) + twin erect ears + brass bridle + glowing turquoise eyes
  for (let y = 124; y <= 137; y += 2) {
    g.ellipsoid(cx, y, cz - 4, 1.5, 1.8, 2.2, P.ebony, MAT_MATTE);
  }
  for (const sx of [-2, 2]) {
    strand(g, [[cx + sx, 136, cz + 2], [cx + sx * 1.4, 142, cz + 1]], P.sandalwood, 1.0, MAT_MATTE);
    g.set(cx + sx + (sx < 0 ? -1 : 1), 135, cz + 5, P.glowTurquoise(cx, 135, cz), MAT_GLOW);
  }
  strand(
    g,
    [[cx - 2, 132, cz + 10], [cx, 134, cz + 6], [cx + 2, 132, cz + 10]],
    P.brassGilt,
    0.8,
    MAT_METAL
  );

  // Carved tailpiece (y = 10..17, z = cz + 6) + carved arched wooden bridge (y = 25..28, z = cz + 5..7)
  g.box(cx - 3, 10, cz + 5, cx + 3, 17, cz + 6, P.ebony, MAT_MATTE);
  g.box(cx - 5, 25, cz + 5, cx + 5, 28, cz + 7, P.hickory, MAT_MATTE);

  // Twin horsehair strings running from tailpiece over bridge up to pegbox (`z = cz + 6..7`)
  for (const sx of [-2, 2]) {
    strand(
      g,
      [
        [cx + sx, 16, cz + 6],
        [cx + sx, 27, cz + 7],
        [cx + sx, 113, cz + 4],
      ],
      P.horsehair,
      0,
      MAT_MATTE
    );
  }

  // Arched rosewood & horsehair bow drawn diagonally across the strings right above the bridge (`0 DISCONNECTED`!)
  const bowHairStart = [10, 22, cz + 7];
  const bowMid = [cx + 2, 28, cz + 7]; // Directly fused onto the strings & bridge top!
  const bowTip = [65, 36, cz + 8];
  strand(g, [bowHairStart, bowMid, bowTip], P.horsehair, 0, MAT_MATTE);
  sweepLimb(
    g,
    [
      [9, 24, cz + 9, 1.8, 1.8, 1.8],
      [24, 31, cz + 11, 1.2, 1.2, 1.2],
      [46, 36, cz + 11, 1.1, 1.1, 1.1],
      [65, 36, cz + 8, 1.3, 1.3, 1.3],
    ],
    P.mahogany,
    MAT_MATTE
  );
  // Ebony & brass frog connecting bow stick to bow hair at left grip end
  g.box(9, 21, cz + 7, 13, 25, cz + 10, P.brassMain, MAT_METAL);

  return finalizeGear(id, g, ctx);
}

/**
 * 2. c2_wep_inst_greyharbor_pearl_concertina (灰港珍珠母贝水手六角手风琴) — Y span >= 64
 * Vertical performance display: oiled mahogany & brass dockside cradle holding a hexagonal sailor's
 * concertina expanded upright with 9 pleated crimson/navy leather bellows folds, mother-of-pearl
 * fretwork end-plates, silver reed keys, and arched leather hand-straps.
 */
function buildGreyharborPearlConcertina(id, ctx) {
  const vs = 0.0054;
  const g = grid(68, 96, 48, vs);
  const cx = 34;
  const cz = 24;

  // Helper for hexagonal mask: |dx|/rx and |(dx)*0.5 +/- dz|/rz
  function inHex(dx, dz, rOuter) {
    const ax = Math.abs(dx);
    const az = Math.abs(dz);
    return ax <= rOuter && ax * 0.52 + az * 0.92 <= rOuter;
  }

  // Oiled-mahogany & brass-footed sailor's cradle plinth (y = 3..13)
  for (const sx of [-16, 16]) {
    for (const sz of [-11, 11]) {
      g.box(cx + sx - 2, 3, cz + sz - 2, cx + sx + 2, 6, cz + sz + 2, P.brassAged, MAT_METAL);
    }
  }
  for (let y = 6; y <= 13; y += 1) {
    const r = 21 - (y - 6) * 0.3;
    for (let dz = -16; dz <= 16; dz += 1) {
      for (let dx = -22; dx <= 22; dx += 1) {
        if (inHex(dx, dz, r)) {
          g.set(cx + dx, y, cz + dz, y === 13 ? P.brassMain(cx + dx, y, cz + dz) : P.mahogany(cx + dx, y, cz + dz), y === 13 ? MAT_METAL : MAT_MATTE);
        }
      }
    }
  }

  // Lower hexagonal mahogany & mother-of-pearl end-box (y = 14..22)
  for (let y = 14; y <= 22; y += 1) {
    for (let dz = -16; dz <= 16; dz += 1) {
      for (let dx = -21; dx <= 21; dx += 1) {
        if (!inHex(dx, dz, 19.5)) continue;
        const onOuterEdge = !inHex(dx, dz, 17.5);
        const onCorner = onOuterEdge && (Math.abs(dx) >= 17 || Math.abs(dz) >= 15);
        if (onCorner) {
          g.set(cx + dx, y, cz + dz, P.brassGilt(cx + dx, y, cz + dz), MAT_METAL);
        } else if (onOuterEdge && (dx + y + dz) % 3 === 0) {
          g.set(cx + dx, y, cz + dz, P.motherOfPearl(cx + dx, y, cz + dz), MAT_MATTE);
        } else {
          g.set(cx + dx, y, cz + dz, P.mahogany(cx + dx, y, cz + dz), MAT_MATTE);
        }
      }
    }
  }

  // 9 Expanded accordion bellows pleats rising vertically with slight sea-shanty S-curve (y = 23..73)
  for (let y = 23; y <= 73; y += 1) {
    const t = (y - 23) / 50;
    const swayX = Math.round(Math.sin(t * Math.PI) * 2.5);
    const foldPhase = Math.abs(((y - 23) % 6) - 3); // 0..3锯齿风箱折痕
    const rFold = 14.8 + foldPhase * 1.35;
    const onRidge = foldPhase === 3;
    const isCrimsonGusset = foldPhase <= 1;
    for (let dz = -16; dz <= 16; dz += 1) {
      for (let dx = -20; dx <= 20; dx += 1) {
        if (!inHex(dx, dz, rFold)) continue;
        // Corner gussets in crimson goatskin, flats in deep navy leather, fold ridges gilt-trimmed
        const cornerZone = Math.abs(dx) > 10 && Math.abs(dz) > 6;
        const col = onRidge
          ? cornerZone
            ? P.brassMain
            : P.goatSkin
          : isCrimsonGusset || cornerZone
            ? P.leatherCrimson
            : P.bellowsBlue;
        g.set(
          cx + swayX + dx,
          y,
          cz + dz,
          col(cx + dx, y, cz + dz),
          onRidge && cornerZone ? MAT_METAL : MAT_MATTE
        );
      }
    }
  }

  // Upper hexagonal mahogany & mother-of-pearl fretwork keyboard end-box (y = 74..83)
  for (let y = 74; y <= 83; y += 1) {
    for (let dz = -16; dz <= 16; dz += 1) {
      for (let dx = -21; dx <= 21; dx += 1) {
        if (!inHex(dx, dz, 19.5)) continue;
        const onOuterEdge = !inHex(dx, dz, 17.5);
        const onCorner = onOuterEdge && (Math.abs(dx) >= 17 || Math.abs(dz) >= 15);
        const onTopPearlInlay = y === 83 && inHex(dx, dz, 15.0) && ((dx + dz) % 3 !== 0);
        if (onCorner) {
          g.set(cx + dx, y, cz + dz, P.brassGilt(cx + dx, y, cz + dz), MAT_METAL);
        } else if (onTopPearlInlay || (onOuterEdge && y >= 78 && (dx + dz) % 2 === 0)) {
          g.set(cx + dx, y, cz + dz, P.motherOfPearl(cx + dx, y, cz + dz), MAT_MATTE);
        } else {
          g.set(cx + dx, y, cz + dz, P.mahogany(cx + dx, y, cz + dz), MAT_MATTE);
        }
      }
    }
  }

  // 14 Raised silver & pearl melody buttons + brass thumb-screw brackets + arched top leather hand-strap (y = 84..91)
  for (const bx of [-11, -7, -3, 3, 7, 11]) {
    for (const bz of [-6, 0, 6]) {
      g.box(cx + bx, 84, cz + bz, cx + bx + 1, 85, cz + bz + 1, P.starSilver, MAT_METAL);
    }
  }
  g.ellipsoid(cx, 84, cz, 3.0, 1.4, 3.0, P.glowCyan, MAT_GLOW);

  for (const sx of [-15, 15]) {
    g.box(cx + sx - 1, 83, cz - 2, cx + sx + 1, 86, cz + 2, P.brassGilt, MAT_METAL);
    // Side hand-strap loops on lower & upper endplates
    strand(
      g,
      [
        [cx + sx + (sx < 0 ? -4 : 4), 16, cz - 6],
        [cx + sx + (sx < 0 ? -7 : 7), 18, cz],
        [cx + sx + (sx < 0 ? -4 : 4), 20, cz + 6],
      ],
      P.leatherBrown,
      1.3,
      MAT_MATTE
    );
  }
  // Top arched leather concertina hand strap reaching y = 91 (total Y span ~89 >> 64!)
  strand(
    g,
    [
      [cx - 15, 85, cz],
      [cx - 8, 90, cz],
      [cx + 8, 90, cz],
      [cx + 15, 85, cz],
    ],
    P.leatherTan,
    1.6,
    MAT_MATTE
  );

  return finalizeGear(id, g, ctx);
}

/**
 * 3. c2_wep_inst_clockwork_polyphonic_hurdy_gurdy (考工齿轮多声部手摇风琴) — Y span >= 68
 * Waisted figure-eight walnut & spruce mechanical wheel-fiddle with S-curved brass hand crank,
 * arched brass rosin-wheel hood, exposed 3-gear clockwork train, raised tangent keybox with
 * chromatic ivory keys, 4 drone/melody strings, and carved astrolabe scroll peghead.
 */
function buildClockworkPolyphonicHurdyGurdy(id, ctx) {
  const vs = 0.0064;
  const g = grid(62, 134, 36, vs);
  const cx = 30;
  const cz = 17;

  // Bottom S-curved steel-and-brass hand crank + leather-wrapped turning handle (y = 3..18)
  g.box(cx - 3, 14, cz - 3, cx + 3, 19, cz + 3, P.brassAged, MAT_METAL);
  sweepLimb(
    g,
    [
      [cx, 15, cz, 2.0, 2.0, 2.0],
      [cx + 5, 11, cz + 2, 1.5, 1.5, 1.5],
      [cx + 12, 9, cz + 4, 1.5, 1.5, 1.5],
      [cx + 12, 4, cz + 4, 2.4, 2.2, 2.4],
    ],
    P.brassGilt,
    MAT_METAL
  );
  g.box(cx + 10, 3, cz + 2, cx + 14, 7, cz + 6, P.leatherBrown, MAT_MATTE);
  // Twin brass luthiery stand feet flanking crank at y = 3..19 so instrument stands balanced upright
  for (const sx of [-11, 11]) {
    strand(
      g,
      [
        [cx + sx, 3, cz - 4],
        [cx + sx, 3, cz + 4],
      ],
      P.walnutDark,
      1.6,
      MAT_MATTE
    );
    strand(
      g,
      [
        [cx + sx, 4, cz],
        [cx + sx * 0.8, 19, cz],
      ],
      P.brassAged,
      1.3,
      MAT_METAL
    );
  }

  // Waisted figure-eight walnut resonator body with spruce top & purfling binding (y = 18..96)
  for (let y = 18; y <= 96; y += 1) {
    const t = (y - 18) / 78;
    // Lower bout peak at t=0.22 (r=18), waist pinch at t=0.52 (r=11.5), upper bout peak at t=0.78 (r=15)
    const lowerBout = 18.0 * Math.exp(-Math.pow((t - 0.22) / 0.26, 2));
    const upperBout = 15.0 * Math.exp(-Math.pow((t - 0.78) / 0.24, 2));
    const waistBridge = 10.5 * Math.exp(-Math.pow((t - 0.50) / 0.22, 2));
    const halfW = Math.max(5, Math.round(Math.max(lowerBout, upperBout, waistBridge)));
    const halfD = 5;
    for (let z = cz - halfD; z <= cz + halfD; z += 1) {
      for (let x = cx - halfW; x <= cx + halfW; x += 1) {
        const dx = (x - cx) / Math.max(1, halfW);
        if (dx * dx > 1.0) continue;
        const onRim = Math.abs(x - cx) >= halfW - 1 || y <= 19 || y >= 95;
        if (z === cz + halfD && !onRim) {
          g.set(x, y, z, P.spruceTop(x, y, z), MAT_MATTE);
        } else if (onRim && (z === cz + halfD || z === cz - halfD)) {
          g.set(x, y, z, P.ebony(x, y, z), MAT_MATTE);
        } else {
          g.set(x, y, z, y % 8 === 0 ? P.walnutDark(x, y, z) : P.walnutMid(x, y, z), MAT_MATTE);
        }
      }
    }
  }

  // Rotating rosined brass wheel & arched brass wheel-cover hood (y = 30..44, z = cz + 5..9)
  for (let dx = -7; dx <= 7; dx += 1) {
    const archH = Math.round(Math.sqrt(Math.max(0, 52 - dx * dx)) * 0.55);
    g.box(cx + dx, 31, cz + 5, cx + dx, 42, cz + 5 + archH, P.brassMain, MAT_METAL);
  }

  // Exposed clockwork 3-gear brass mechanism on right lower soundboard (+X, y = 26..48, z = cz + 6)
  for (const [gx, gy, gr] of [
    [cx + 10, 34, 4.5],
    [cx + 13, 43, 3.4],
    [cx - 10, 34, 4.0],
  ]) {
    for (let deg = 0; deg < 360; deg += 15) {
      const rad = (deg * Math.PI) / 180;
      const tooth = deg % 30 === 0 ? 1.0 : 0;
      for (let r = 0; r <= gr + tooth; r += 1) {
        g.set(
          Math.round(gx + Math.cos(rad) * r),
          Math.round(gy + Math.sin(rad) * r),
          cz + 6,
          r <= 1.2 ? P.steelBright(gx, gy, cz) : P.brassGilt(gx, gy, cz),
          MAT_METAL
        );
      }
    }
    g.set(gx, gy, cz + 7, P.glowCyan(gx, gy, cz + 7), MAT_GLOW);
  }

  // Raised walnut tangent keybox along center spine (y = 45..94, z = cz + 5..9) + 12 projecting ivory keys on -X!
  g.box(cx - 4, 45, cz + 5, cx + 4, 94, cz + 9, P.walnutDark, MAT_MATTE);
  g.box(cx - 3, 46, cz + 9, cx + 3, 93, cz + 9, P.brassAged, MAT_METAL);
  for (let k = 0; k < 12; k += 1) {
    const ky = 48 + k * 3.8;
    const iy = Math.round(ky);
    // Natural ivory lower row & ebony accidental upper row projecting out left side of keybox
    g.box(cx - 9, iy, cz + 6, cx - 4, iy + 1, cz + 7, P.boneIvory, MAT_MATTE);
    if (k % 3 !== 0) {
      g.box(cx - 8, iy + 1, cz + 8, cx - 4, iy + 2, cz + 9, P.ebony, MAT_MATTE);
    }
  }

  // Sympathetic brass & cyan-glowing drone strings flanking keybox from tailpiece (y=21) up to pegbox (y=102)
  g.box(cx - 5, 20, cz + 5, cx + 5, 28, cz + 7, P.ebony, MAT_MATTE);
  for (const sx of [-7, -5, 5, 7]) {
    strand(
      g,
      [
        [cx + Math.sign(sx) * 4, 23, cz + 6],
        [cx + sx, 36, cz + 7],
        [cx + sx, 94, cz + 6],
        [cx + Math.sign(sx) * 3, 102, cz + 4],
      ],
      Math.abs(sx) === 7 ? P.glowCyan : P.brassGilt,
      0,
      Math.abs(sx) === 7 ? MAT_GLOW : MAT_METAL
    );
  }

  // Carved clockwork pegbox & astrolabe scroll head (y = 96..128)
  g.box(cx - 4, 96, cz - 3, cx + 4, 114, cz + 4, P.walnutDark, MAT_MATTE);
  for (const py of [100, 106, 112]) {
    for (const sx of [-1, 1]) {
      strand(g, [[cx, py, cz], [cx + sx * 9, py, cz]], P.ebony, 1.1, MAT_MATTE);
      g.ellipsoid(cx + sx * 9, py, cz, 1.5, 1.8, 1.5, P.brassGilt, MAT_METAL);
    }
  }
  // Openwork brass gear-scroll finial crowning pegbox (y = 114..128)
  g.ellipsoid(cx, 121, cz + 1, 5.5, 6.5, 3.2, P.brassGilt, MAT_METAL);
  g.ellipsoid(cx, 121, cz + 1, 2.6, 2.6, 3.8, P.glowCyan, MAT_GLOW);

  return finalizeGear(id, g, ctx);
}

/* ============================================================================
 * GROUP D: 6 DAILY ARTISAN WORKSHOP TOOLS
 * ========================================================================== */

/**
 * 4. c5_wt_tool_joiner_tension_frame_saw (木匠黄铜紧绳框锯)
 * Walnut H-frame joiner's tension frame saw with fine-toothed quenched steel blade on left,
 * mortised center stretcher bar, double-twisted hemp tension cord on right, and brass toggle windlass.
 */
function buildJoinerTensionFrameSaw(id, ctx) {
  const vs = 0.0064;
  const g = grid(74, 130, 24, vs);
  const cz = 12;

  const xBlade = 15;
  const xCord = 57;

  // Bottom & Top turned walnut & leather-wrapped frame cheeks/handles extending below/above arms
  // Left & Right horizontal walnut frame arms at y = 16..21 and y = 109..114
  for (const yArm of [18, 111]) {
    sweepLimb(
      g,
      [
        [xBlade - 3, yArm, cz, 2.8, 3.0, 2.8],
        [36, yArm + (yArm < 60 ? 2 : -2), cz, 2.6, 3.2, 2.6],
        [xCord + 3, yArm, cz, 2.5, 2.8, 2.5],
      ],
      P.walnutMid,
      MAT_MATTE
    );
    // Brass blade-holder pins & leather-wrapped grip handles extending outward at blade end
    g.box(xBlade - 2, yArm - 3, cz - 4, xBlade + 2, yArm + 3, cz + 4, P.brassMain, MAT_METAL);
  }

  // Ergonomic leather-wrapped lower & upper sawyer handles at (xBlade, y = 3..16) and (xBlade, y = 113..125)
  turnStack(g, xBlade, cz, [[3, 2.4], [6, 3.2], [14, 2.6], [17, 2.8]], P.leatherBrown, MAT_MATTE);
  turnStack(g, xBlade, cz, [[113, 2.8], [116, 2.6], [123, 3.2], [126, 2.2]], P.leatherTan, MAT_MATTE);
  g.ellipsoid(xBlade, 3, cz, 2.6, 1.2, 2.6, P.brassGilt, MAT_METAL);
  g.ellipsoid(xBlade, 126, cz, 2.4, 1.2, 2.4, P.brassGilt, MAT_METAL);

  // Center mortise-and-tenon vertical walnut stretcher strut connecting lower & upper arms!
  // Wait: in a classic frame saw, the two arms run vertically OR horizontally; here blade & cord run
  // vertically along Y (`y = 18..111`), the two cheeks are at `y = 18` and `y = 111`, and the central
  // H-stretcher column runs vertically at `x = 36, y = 19..110`!
  for (let y = 19; y <= 110; y += 1) {
    const swell = 2.4 + Math.sin(((y - 19) / 91) * Math.PI) * 1.1;
    g.ellipsoid(36, y, cz, swell, 1.0, 2.4, y % 14 === 0 ? P.walnutDark : P.hickory, MAT_MATTE);
  }
  for (const fy of [21, 64, 108]) {
    g.box(33, fy - 1, cz - 4, 39, fy + 1, cz + 4, P.brassMain, MAT_METAL);
  }

  // Quenched fine-toothed steel saw blade tensioned along left side (x = 12..17, y = 19..110)
  for (let y = 19; y <= 110; y += 1) {
    const toothExt = y % 3 === 0 ? 2 : 0;
    g.box(xBlade - 2 - toothExt, y, cz, xBlade - 1, y, cz, P.steelMirror, MAT_METAL);
    g.box(xBlade, y, cz - 1, xBlade + 2, y, cz + 1, P.steelDark, MAT_METAL);
  }

  // Double-twisted hemp tension cord along right side (x = 57, y = 18..111) + brass toggle windlass lever locking into stretcher!
  for (let y = 18; y <= 111; y += 1) {
    const twistZ = Math.round(Math.sin(y * 0.45) * 1.2);
    g.ellipsoid(xCord, y, cz + twistZ, 1.4, 1.1, 1.4, P.hempCord, MAT_MATTE);
    g.ellipsoid(xCord, y, cz - twistZ, 1.3, 1.1, 1.3, P.leatherTan, MAT_MATTE);
  }
  // Brass turnbuckle drum & walnut toggle lever spanning from tension cord (x=57, y=64) to center stretcher (x=37, y=64)
  g.ellipsoid(xCord, 64, cz, 2.8, 3.6, 2.8, P.brassGilt, MAT_METAL);
  sweepLimb(
    g,
    [
      [xCord, 64, cz, 2.0, 2.0, 2.0],
      [46, 67, cz + 4, 1.8, 1.8, 1.8],
      [37, 64, cz + 1, 1.8, 1.8, 1.8],
    ],
    P.brassMain,
    MAT_METAL
  );

  return finalizeGear(id, g, ctx);
}

/**
 * 5. c5_wt_tool_forgesmith_tongs_crosspeen_set (铁匠长柄火钳与横刃锻锤组)
 * Riveted iron & thick oxhide forge rack uniting long-jaw blacksmith tongs (clamping a glowing
 * orange-white steel billet!) on the left with a hickory-handled cross-peen forging hammer on the right
 * into a 100% 6-connected single-component masterwork.
 */
function buildForgesmithTongsCrosspeenSet(id, ctx) {
  const vs = 0.0064;
  const g = grid(74, 130, 30, vs);
  const cz = 15;

  // Forged iron anvil-side tool pedestal & riveted oxhide double-holster belt rack (y = 3..54, x = 15..59)
  g.box(16, 3, cz - 7, 58, 6, cz + 7, P.ironBlack, MAT_METAL);
  g.box(19, 6, cz - 5, 55, 10, cz + 5, P.walnutDark, MAT_MATTE);
  // Central forged-iron upright post & twin leather/brass tool-holster cradles at y = 38..52
  g.box(35, 10, cz - 3, 39, 52, cz + 3, P.steelDark, MAT_METAL);
  g.box(16, 40, cz - 5, 58, 50, cz + 5, P.leatherBrown, MAT_MATTE);
  for (const rx of [18, 29, 37, 45, 56]) {
    g.box(rx - 1, 43, cz + 5, rx + 1, 47, cz + 6, P.brassGilt, MAT_METAL);
    g.box(rx - 1, 43, cz - 6, rx + 1, 47, cz - 5, P.brassGilt, MAT_METAL);
  }

  // LEFT TOOL (xCenter = 24): Long-handled blacksmith box-jaw tongs (y = 6..124) clamping glowing billet!
  const tx = 24;
  for (const s of [-1, 1]) {
    // Lower reins from y = 6 crossing cleanly through brass box-pivot at y = 76
    sweepLimb(
      g,
      [
        [tx + s * 5, 6, cz, 1.6, 1.6, 1.6],
        [tx + s * 4, 45, cz, 1.7, 1.7, 1.7],
        [tx + s * 2, 68, cz + s * 1, 1.8, 1.8, 1.8],
        [tx, 76, cz, 2.4, 2.4, 2.4],
        [tx - s * 3.5, 88, cz, 2.0, 2.0, 2.2],
        [tx - s * 3.2, 104, cz, 2.0, 2.0, 2.4],
      ],
      P.steelDark,
      MAT_METAL
    );
    // Heat-insulated leather wrap on lower tong grips (y = 10..28)
    sweepLimb(
      g,
      [
        [tx + s * 5, 10, cz, 2.0, 1.5, 2.0],
        [tx + s * 4.5, 28, cz, 2.0, 1.5, 2.0],
      ],
      P.leatherCrimson,
      MAT_MATTE
    );
  }
  // Brass box-joint rivet at tong hinge (y = 76)
  g.ellipsoid(tx, 76, cz, 2.8, 2.8, 3.4, P.brassGilt, MAT_METAL);

  // White-hot glowing forged steel blade billet gripped tightly inside the tong jaws (y = 92..123)!
  g.box(tx - 2, 92, cz - 2, tx + 2, 118, cz + 2, P.glowAmber, MAT_GLOW);
  g.box(tx - 1, 118, cz - 1, tx + 1, 123, cz + 1, P.glowSunGold, MAT_GLOW);

  // RIGHT TOOL (xCenter = 50): Hickory-handled Cross-Peen Blacksmith Hammer (y = 6..112)
  const hx = 50;
  for (let y = 6; y <= 94; y += 1) {
    const rx = 2.3 + Math.sin(((y - 6) / 88) * Math.PI * 1.4) * 0.5;
    const isWrap = y >= 14 && y <= 34;
    g.ellipsoid(hx, y, cz, rx, 1.0, rx * 1.15, isWrap ? P.leatherBurgundy : P.hickory, MAT_MATTE);
  }
  g.box(hx - 3, 92, cz - 3, hx + 3, 96, cz + 3, P.brassMain, MAT_METAL);

  // Forged steel cross-peen hammerhead at y = 96..109 (octagonal striking face toward +Z, horizontal wedge peen toward -Z, or along X: x = 38..63)
  g.box(hx - 6, 97, cz - 5, hx + 9, 108, cz + 5, P.steelDark, MAT_METAL);
  // Chamfered mirror-bright flat striking face on +X (x = 59..63)
  g.box(hx + 9, 98, cz - 4, hx + 12, 107, cz + 4, P.steelBright, MAT_METAL);
  // Tapered horizontal cross-peen wedge on -X (x = 37..44) bridging close to rack/center
  for (let s = 0; s <= 7; s += 1) {
    const halfH = Math.max(1, Math.round(5 - s * 0.55));
    g.box(
      hx - 6 - s,
      102 - halfH,
      cz - 5,
      hx - 6 - s,
      103 + halfH,
      cz + 5,
      s >= 5 ? P.steelMirror : P.steelMid,
      MAT_METAL
    );
  }
  // Iron wedge & brass cap atop eye (y = 109..112)
  g.box(hx - 2, 109, cz - 2, hx + 2, 112, cz + 2, P.brassGilt, MAT_METAL);

  return finalizeGear(id, g, ctx);
}

/**
 * 6. c5_wt_tool_apothecary_brass_herb_shears (药师青铜雕花采药剪) — Y span >= 64
 * Embossed moss-leather apothecary belt holster with brass tip chape holding filigree bronze-and-silver
 * curved herb-harvesting shears with glowing emerald pivot jewel, S-leaf return spring, and moss-leather
 * wrapped ornate finger loops.
 */
function buildApothecaryBrassHerbShears(id, ctx) {
  const vs = 0.0054;
  const g = grid(58, 114, 28, vs);
  const cx = 29;
  const cz = 14;

  // Embossed moss-green leather belt scabbard/holster cradling lower blades (y = 3..42)
  turnStack(g, cx, cz, [[3, 2.2], [7, 3.6], [11, 4.4]], P.brassGilt, MAT_METAL);
  for (let y = 11; y <= 42; y += 1) {
    const t = (y - 11) / 31;
    const rx = 4.5 + t * 5.2;
    const rz = 3.2 + t * 1.4;
    const col = y >= 39 ? P.brassMain : (y + Math.round(rx)) % 7 === 0 ? P.bronzePatina : P.leatherMoss;
    g.ellipsoid(cx, y, cz, rx, 1.1, rz, col, y >= 39 ? MAT_METAL : MAT_MATTE);
  }
  // Belt suspension loop on back of leather sheath (-Z)
  strand(
    g,
    [
      [cx, 38, cz - 4],
      [cx, 46, cz - 7],
      [cx, 30, cz - 7],
      [cx, 24, cz - 4],
    ],
    P.leatherBrown,
    1.4,
    MAT_MATTE
  );

  // Curved silver-bronze sap-grooved pruning blades rising from inside sheath (y = 20..62) through pivot (y = 58)
  for (const s of [-1, 1]) {
    sweepLimb(
      g,
      [
        [cx + s * 2 + 2, 22, cz + s * 0.6, 1.5, 1.5, 1.0],
        [cx + s * 4.5 + 1, 42, cz + s * 1.0, 2.4, 1.6, 1.1],
        [cx, 58, cz + s * 1.0, 3.2, 2.2, 1.3],
      ],
      s > 0 ? P.steelMirror : P.emeraldSilver,
      MAT_METAL
    );
    // Filigree bronze shanks crossing from pivot (y = 58) up to ornate finger bows (y = 92)
    sweepLimb(
      g,
      [
        [cx, 58, cz + s * 1.0, 2.6, 2.0, 1.3],
        [cx - s * 6, 74, cz, 2.0, 1.8, 1.6],
        [cx - s * 10, 86, cz, 1.9, 1.8, 1.7],
      ],
      P.bronzeWarm,
      MAT_METAL
    );

    // Ornate moss-leather-wrapped oval finger loops at top (y = 86..108 -> Y span ~106 >> 64!)
    const loopCx = cx - s * 12;
    const loopCy = 97;
    for (let deg = 0; deg < 360; deg += 8) {
      const rad = (deg * Math.PI) / 180;
      const lx = Math.round(loopCx + Math.cos(rad) * 6.5);
      const ly = Math.round(loopCy + Math.sin(rad) * 9.0);
      const outerCushion = Math.cos(rad) * (-s) > 0;
      g.ellipsoid(
        lx,
        ly,
        cz,
        1.8,
        1.8,
        1.8,
        outerCushion ? P.leatherMoss : P.brassGilt,
        outerCushion ? MAT_MATTE : MAT_METAL
      );
    }
  }

  // S-curved bronze return leaf-spring tensioned between the two shanks (y = 66..82)
  strand(
    g,
    [
      [cx - 6, 74, cz],
      [cx - 2, 78, cz],
      [cx + 2, 70, cz],
      [cx + 6, 74, cz],
    ],
    P.brassGilt,
    1.0,
    MAT_METAL
  );

  // Flower-rosette bronze pivot screw inlaid with glowing emerald dew-jade cabochon (y = 58)
  g.ellipsoid(cx, 58, cz, 4.2, 4.2, 2.6, P.brassGilt, MAT_METAL);
  g.ellipsoid(cx, 58, cz + 3, 2.0, 2.0, 1.2, P.glowEmerald, MAT_GLOW);
  g.ellipsoid(cx, 58, cz - 3, 2.0, 2.0, 1.2, P.turquoise, MAT_MATTE);

  return finalizeGear(id, g, ctx);
}

/**
 * 7. c5_wt_tool_prospector_compass_geode_pick (探矿师嵌罗盘破岩鹤嘴镐)
 * Octagonal hickory shaft housing a shock-mounted brass magnetic-lode compass dial, topped by
 * a forged tungsten-steel curved geode-breaker pick beak (+X) and knurled hammer poll (-X).
 */
function buildProspectorCompassGeodePick(id, ctx) {
  const vs = 0.0068;
  const g = grid(70, 130, 26, vs);
  const cx = 33;
  const cz = 13;

  // Brass pommel cap & lanyard loop + octagonal hickory handle (y = 3..114)
  turnStack(g, cx, cz, [[3, 2.2], [6, 3.6], [10, 3.0]], P.brassAged, MAT_METAL);
  for (let y = 10; y <= 108; y += 1) {
    const inGrip = (y >= 12 && y <= 28) || (y >= 62 && y <= 78);
    const rx = inGrip ? 3.1 : 2.7;
    g.ellipsoid(cx, y, cz, rx, 1.0, rx * 1.15, inGrip ? P.leatherBrown : P.hickory, MAT_MATTE);
  }

  // Enlarged brass shock-mounted magnetic-lode compass bezel inlaid into shaft (y = 36..52)
  g.ellipsoid(cx, 44, cz, 7.2, 8.0, 4.2, P.brassMain, MAT_METAL);
  g.ellipsoid(cx, 44, cz + 3, 5.2, 5.8, 1.6, P.boneIvory, MAT_MATTE);
  g.ellipsoid(cx, 44, cz - 3, 5.2, 5.8, 1.6, P.brassAged, MAT_METAL);
  // Glowing cyan magnetic lode-needle pointing NE across compass face (+Z)
  strand(g, [[cx - 3, 41, cz + 5], [cx + 3, 47, cz + 5]], P.glowCyan, 0.8, MAT_GLOW);

  // Riveted steel langet cheek-straps gripping upper shaft (y = 84..108)
  for (const sx of [-3, 3]) {
    g.box(cx + sx, 84, cz - 2, cx + sx, 108, cz + 2, P.steelDark, MAT_METAL);
    for (const ry of [88, 96, 104]) {
      g.set(cx + sx + Math.sign(sx), ry, cz, P.brassGilt(cx, ry, cz), MAT_METAL);
    }
  }

  // Central steel socket collar (y = 106..118) + top chisel finial (y = 118..125)
  g.box(cx - 5, 106, cz - 4, cx + 5, 118, cz + 4, P.steelDark, MAT_METAL);
  turnStack(g, cx, cz, [[118, 3.2], [122, 2.0], [125, 1.0]], P.brassGilt, MAT_METAL);

  // Knurled waffle-faced square hammer poll on -X (x = 13..28, y = 107..117)
  g.box(16, 108, cz - 3, cx - 5, 116, cz + 3, P.steelDark, MAT_METAL);
  g.box(13, 107, cz - 4, 16, 117, cz + 4, P.steelBright, MAT_METAL);
  for (let py = 108; py <= 116; py += 2) {
    for (let pz = cz - 3; pz <= cz + 3; pz += 2) {
      g.set(12, py, pz, P.steelMirror(12, py, pz), MAT_METAL);
    }
  }

  // Sweeping curved tungsten-steel geode-breaker pick beak on +X (x = 38..65, curving down to y = 98)
  sweepLimb(
    g,
    [
      [cx + 5, 112, cz, 3.8, 4.4, 3.4],
      [cx + 15, 111, cz, 3.2, 3.5, 2.8],
      [cx + 24, 106, cz, 2.4, 2.4, 2.0],
      [cx + 31, 98, cz, 1.3, 1.3, 1.2],
    ],
    P.steelMid,
    MAT_METAL
  );
  strand(
    g,
    [
      [cx + 14, 114, cz],
      [cx + 24, 108, cz],
      [cx + 32, 97, cz],
    ],
    P.steelMirror,
    0.8,
    MAT_METAL
  );

  return finalizeGear(id, g, ctx);
}

/**
 * 8. c5_wt_tool_baker_carved_oak_oven_peel (烘焙坊刻纹橡木出炉长铲)
 * White-oak hearth bakery peel with dual suede heat-grips, riveted brass socket ferrule, raised
 * dorsal spine rib, beveled loaf-scoop leading edge, and golden wheat-sheaf relief on the blade.
 */
function buildBakerCarvedOakOvenPeel(id, ctx) {
  const vs = 0.0074;
  const g = grid(54, 162, 22, vs);
  const cx = 27;
  const cz = 11;

  // Brass hanging pommel finial + long turned white-oak handle with dual suede grip wraps (y = 3..94)
  turnStack(g, cx, cz, [[3, 3.6], [6, 2.8], [9, 4.2]], P.brassMain, MAT_METAL);
  strand(g, [[cx, 9, cz + 3], [cx, 14, cz + 5], [cx, 19, cz + 2]], P.leatherBrown, 1.1, MAT_MATTE);
  for (let y = 9; y <= 92; y += 1) {
    const inSuede = (y >= 18 && y <= 34) || (y >= 56 && y <= 72);
    const col = inSuede ? (y % 4 === 0 ? P.walnutDark : P.leatherTan) : P.whiteOak;
    g.ellipsoid(cx, y, cz, inSuede ? 2.8 : 2.4, 1.0, inSuede ? 2.8 : 2.4, col, MAT_MATTE);
  }

  // Flared riveted brass socket collar locking shaft to broad oak peel paddle (y = 89..97)
  for (let y = 89; y <= 97; y += 1) {
    const w = 3 + Math.round(((y - 89) / 8) * 5);
    g.box(cx - w, y, cz - 4, cx + w, y, cz + 3, P.brassMain, MAT_METAL);
  }

  // Broad chamfered white-oak bakery peel blade (y = 97..157, x = 8..46)
  for (let y = 97; y <= 157; y += 1) {
    let halfW = 19;
    if (y < 107) {
      halfW = 8 + Math.round(((y - 97) / 10) * 11);
    } else if (y > 145) {
      halfW = Math.max(8, Math.round(19 - ((y - 145) / 12) * 10));
    }
    const isBevelTip = y >= 151;
    const zLo = isBevelTip ? cz : cz - 1;
    const zHi = cz + 1;
    for (let x = cx - halfW; x <= cx + halfW; x += 1) {
      const onRim = Math.abs(x - cx) >= halfW - 1 || isBevelTip;
      const col = onRim ? P.oakToast : P.whiteOak;
      g.box(x, y, zLo, x, y, zHi, col, MAT_MATTE);
    }
    // Load-bearing dorsal spine rib on -Z (y = 97..136)
    if (y <= 136) {
      const ribW = Math.max(1, Math.round(3 * (1 - (y - 97) / 42)));
      g.box(cx - ribW, y, cz - 3, cx + ribW, y, cz - 2, P.oakToast, MAT_MATTE);
    }
  }

  // Relief-carved golden wheat-sheaf stem & chevron kernels on front paddle face (+Z = cz + 2)
  strand(g, [[cx, 104, cz + 2], [cx, 144, cz + 2]], P.brassGilt, 0.8, MAT_MATTE);
  for (const wy of [112, 119, 126, 133, 140]) {
    for (const sx of [-1, 1]) {
      strand(
        g,
        [
          [cx + sx * 2, wy, cz + 2],
          [cx + sx * 7, wy + 5, cz + 2],
        ],
        P.glowSunGold,
        0.9,
        MAT_MATTE
      );
    }
  }

  return finalizeGear(id, g, ctx);
}

/**
 * 9. c5_wt_tool_clockmaker_archimedes_hand_drill (钟表匠螺旋黄铜手摇钻) — Y span >= 68
 * Jeweler's slotted brass-and-walnut watch-plate jig base engaging the fluted micro-twist steel bit,
 * knurled 3-jaw steel chuck, double-helix Archimedes spiral brass shaft, sliding leather-wrapped
 * shuttle with side crank knob, and walnut mushroom palm-rest with ruby thrust bearing.
 */
function buildClockmakerArchimedesHandDrill(id, ctx) {
  const vs = 0.0054;
  const g = grid(48, 122, 34, vs);
  const cx = 22;
  const cz = 17;

  // Compact jeweler's brass-bound walnut watch-plate drilling block at base (y = 3..10)
  g.box(cx - 9, 3, cz - 7, cx + 9, 8, cz + 7, P.walnutDark, MAT_MATTE);
  g.box(cx - 8, 8, cz - 6, cx + 8, 10, cz + 6, P.brassAged, MAT_METAL);
  g.set(cx + 5, 10, cz + 3, P.glowCyan(cx + 5, 10, cz + 3), MAT_GLOW);

  // Fluted hardened micro-twist steel drill bit seated into watch-plate bore (y = 9..26)
  for (let y = 9; y <= 26; y += 1) {
    const fluteX = Math.round(Math.cos(y * 0.8) * 0.8);
    const fluteZ = Math.round(Math.sin(y * 0.8) * 0.8);
    g.box(cx - 1, y, cz - 1, cx + 1, y, cz + 1, P.steelDark, MAT_METAL);
    g.set(cx + fluteX, y, cz + fluteZ, P.steelMirror(cx, y, cz), MAT_METAL);
  }

  // Knurled 3-jaw collet steel chuck (y = 26..39)
  turnStack(
    g,
    cx,
    cz,
    [
      [26, 2.2],
      [30, 4.5],
      [37, 4.5],
      [39, 3.0],
    ],
    (x, y, z) => ((x + y + z) % 2 === 0 ? P.steelBright(x, y, z) : P.steelDark(x, y, z)),
    MAT_METAL
  );

  // Archimedes double-helix spiral-grooved brass reciprocating drive shaft (y = 39..96)
  for (let y = 39; y <= 96; y += 1) {
    g.ellipsoid(cx, y, cz, 2.2, 1.0, 2.2, P.brassAged, MAT_METAL);
    for (const phase of [0, Math.PI]) {
      const hx = Math.round(cx + Math.cos(y * 0.42 + phase) * 2.6);
      const hz = Math.round(cz + Math.sin(y * 0.42 + phase) * 2.6);
      g.ellipsoid(hx, y, hz, 1.2, 1.0, 1.2, P.brassGilt, MAT_METAL);
    }
  }

  // Sliding leather-wrapped brass drive shuttle (y = 54..70) + projecting side crank arm & walnut knob (+X)
  turnStack(g, cx, cz, [[54, 4.6], [56, 5.2], [68, 5.2], [70, 4.6]], P.brassMain, MAT_METAL);
  turnStack(g, cx, cz, [[57, 5.4], [67, 5.4]], P.leatherBrown, MAT_MATTE);
  sweepLimb(
    g,
    [
      [cx + 5, 62, cz, 1.8, 1.8, 1.8],
      [cx + 14, 65, cz, 1.5, 1.5, 1.5],
      [cx + 18, 72, cz, 2.8, 3.2, 2.8],
    ],
    P.brassGilt,
    MAT_METAL
  );
  g.ellipsoid(cx + 18, 73, cz, 2.8, 2.4, 2.8, P.walnutMid, MAT_MATTE);

  // Swiveling brass ferrule & turned walnut mushroom palm-rest cap with ruby thrust jewel (y = 96..115 -> Y span ~113 >> 68!)
  turnStack(g, cx, cz, [[96, 3.4], [100, 3.8]], P.brassGilt, MAT_METAL);
  turnStack(
    g,
    cx,
    cz,
    [
      [100, 4.2],
      [105, 7.6],
      [110, 7.2],
      [114, 4.0],
    ],
    P.walnutMid,
    MAT_MATTE
  );
  g.ellipsoid(cx, 115, cz, 2.4, 1.4, 2.4, P.rubyBearing, MAT_MATTE);

  return finalizeGear(id, g, ctx);
}

/* ============================================================================
 * GROUP E: 6 SIX-POLITY CULTURAL SIGNATURE WEAPONS & BUCKLER SHIELD
 * ========================================================================== */

/**
 * 10. c5_wt_wep_morningstar_flanged_sun_mace (晨星六翼破甲鎏金页锤)
 * Crimson cross-wrapped grip, octagonal gilt rondel guard, fluted dark-steel shaft, 8-flanged
 * solar armor-piercing mace head with gilt sun-ray blades & glowing runes, and spire finial.
 */
function buildMorningstarFlangedSunMace(id, ctx) {
  const vs = 0.0066;
  const g = grid(56, 134, 56, vs);
  const cx = 28;
  const cz = 28;

  // Faceted gilt sun-pommel (y = 3..11) + crimson cross-wrapped leather grip (y = 11..36)
  turnStack(g, cx, cz, [[3, 2.4], [7, 4.8], [11, 3.2]], P.brassGilt, MAT_METAL);
  for (let y = 11; y <= 36; y += 1) {
    const rib = (y % 5 === 0);
    g.ellipsoid(cx, y, cz, rib ? 3.4 : 3.0, 1.0, rib ? 3.4 : 3.0, rib ? P.leatherBurgundy : P.leatherCrimson, MAT_MATTE);
  }

  // Flared brass rondel hand-guard disc (y = 36..40) + fluted dark-steel shaft (y = 40..80)
  turnStack(g, cx, cz, [[36, 4.2], [38, 8.2], [40, 4.5]], P.brassGilt, MAT_METAL);
  for (let y = 40; y <= 80; y += 1) {
    const collar = y === 54 || y === 68 || y >= 78;
    g.ellipsoid(
      cx,
      y,
      cz,
      collar ? 3.8 : 3.0,
      1.0,
      collar ? 3.8 : 3.0,
      collar ? P.brassMain : P.steelDark,
      MAT_METAL
    );
  }

  // Dark-steel mace core drum (y = 80..114)
  turnStack(g, cx, cz, [[80, 4.2], [86, 5.2], [108, 5.2], [114, 3.8]], P.ironBlack, MAT_METAL);

  // 8 Radial armor-piercing solar flanges every 45 deg with stepped sun-ray profile & gilt cutting edges!
  for (let f = 0; f < 8; f += 1) {
    const ang = (f * Math.PI) / 4;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const nx = -sa;
    const nz = ca;

    for (let y = 81; y <= 113; y += 1) {
      const u = (y - 97) / 16; // -1 .. +1
      // Stepped solar ray silhouette peaking at y = 97 (reach = 16 cells) with twin secondary barbs
      const notch = Math.abs(Math.abs(y - 97) - 7) <= 1 ? -2.2 : 0;
      const maxReach = Math.round(5.0 + 11.5 * Math.max(0, 1 - u * u * 0.85) + notch);
      for (let r = 4; r <= maxReach; r += 1) {
        const px = Math.round(cx + ca * r);
        const pz = Math.round(cz + sa * r);
        const isEdge = r >= maxReach - 1;
        const isRune = r === 8 && Math.abs(y - 97) <= 4;
        const col = isRune ? P.glowSunGold : isEdge ? P.brassGilt : P.steelMid;
        const mat = isRune ? MAT_GLOW : MAT_METAL;
        g.set(px, y, pz, col(px, y, pz), mat);
        if (r <= maxReach - 2) {
          g.set(Math.round(px + nx * 0.7), y, Math.round(pz + nz * 0.7), P.steelDark(px, y, pz), MAT_METAL);
          g.set(Math.round(px - nx * 0.7), y, Math.round(pz - nz * 0.7), P.steelDark(px, y, pz), MAT_METAL);
        }
      }
    }
  }

  // Faceted helmet-breaker spire spike crowning the mace head (y = 114..129)
  turnStack(
    g,
    cx,
    cz,
    [
      [114, 4.2],
      [118, 3.0],
      [124, 1.8],
      [129, 0.8],
    ],
    P.steelMirror,
    MAT_METAL
  );

  return finalizeGear(id, g, ctx);
}

/**
 * 11. c5_wt_wep_emerald_twin_crescent_glaive (翠环叶脉双月长柄战戟)
 * Ironbirch polearm with dual emerald leather grip bands, bronze lotus-wing guard, tall willow-leaf
 * main silver-emerald glaive blade with glowing leaf-vein fuller, and opposed rear crescent parrying hook.
 */
function buildEmeraldTwinCrescentGlaive(id, ctx) {
  const vs = 0.0082;
  const g = grid(56, 172, 26, vs);
  const cx = 27;
  const cz = 13;

  // Bronze leaf-bud butt-spike (y = 3..14) + resilient ironbirch polearm haft (y = 14..104)
  turnStack(g, cx, cz, [[3, 1.1], [8, 2.8], [13, 3.4], [15, 2.6]], P.bronzeWarm, MAT_METAL);
  for (let y = 15; y <= 104; y += 1) {
    const inGrip = (y >= 26 && y <= 46) || (y >= 66 && y <= 88);
    const isBand = y === 26 || y === 46 || y === 66 || y === 88;
    if (isBand) {
      g.ellipsoid(cx, y, cz, 3.2, 1.2, 3.2, P.brassGilt, MAT_METAL);
    } else {
      const col = inGrip ? (y % 4 === 0 ? P.walnutDark : P.leatherMoss) : P.ironbirch;
      g.ellipsoid(cx, y, cz, inGrip ? 2.8 : 2.4, 1.0, inGrip ? 2.9 : 2.5, col, MAT_MATTE);
    }
  }

  // Sweeping bronze lotus-leaf guard wings at blade collar (y = 104..113)
  g.box(cx - 4, 103, cz - 3, cx + 4, 112, cz + 3, P.bronzeWarm, MAT_METAL);
  for (const sx of [-1, 1]) {
    sweepLimb(
      g,
      [
        [cx + sx * 3, 106, cz, 2.4, 2.4, 2.6],
        [cx + sx * 11, 109, cz, 2.0, 2.2, 2.0],
        [cx + sx * 16, 114, cz, 1.3, 1.6, 1.4],
      ],
      P.brassGilt,
      MAT_METAL
    );
  }
  g.ellipsoid(cx, 108, cz + 4, 2.2, 2.8, 1.3, P.glowEmerald, MAT_GLOW);

  // Main upper willow-crescent glaive blade (y = 111..167, sweeping gracefully along +X)
  for (let y = 111; y <= 167; y += 1) {
    const t = (y - 111) / 56;
    const spineX = cx - 2 + Math.round(Math.sin(t * Math.PI * 0.85) * 4.0 + Math.pow(t, 2.2) * 5.0);
    const bladeW = Math.max(1, Math.round(Math.sin(Math.pow(t, 0.72) * Math.PI) * 13.5));
    for (let dx = 0; dx <= bladeW; dx += 1) {
      const px = spineX + dx;
      const isEdge = dx >= bladeW - 2;
      const isVein = dx === Math.round(bladeW * 0.35) && y >= 118 && y <= 156;
      const halfThick = dx <= 3 ? 1 : 0;
      const col = isVein ? P.glowEmerald : isEdge ? P.steelMirror : P.emeraldSilver;
      const mat = isVein ? MAT_GLOW : MAT_METAL;
      g.box(px, y, cz - halfThick, px, y, cz + halfThick, col, mat);
    }
  }

  // Opposed rear crescent parrying moon-hook blade on -X (y = 112..149)
  for (let y = 112; y <= 149; y += 1) {
    const t = (y - 112) / 37;
    const arcOut = Math.round(Math.sin(t * Math.PI) * 11.0);
    const innerX = cx - 3 - Math.round(Math.sin(t * Math.PI) * 4.5);
    const outerX = cx - 4 - arcOut;
    for (let x = outerX; x <= innerX; x += 1) {
      const isEdge = x <= outerX + 1;
      g.box(
        x,
        y,
        cz - (x >= innerX - 1 ? 1 : 0),
        x,
        y,
        cz + (x >= innerX - 1 ? 1 : 0),
        isEdge ? P.steelMirror : P.bronzePatina,
        MAT_METAL
      );
    }
  }

  return finalizeGear(id, g, ctx);
}

/**
 * 12. c5_wt_wep_ironthorn_bearded_breach_axe (铁荆鸦喙钩刃破阵斧)
 * Heavy two-handed ashwood breach axe reinforced with riveted iron langets, deep shield-hooking
 * bearded broad-blade (+X) with crimson fuller rune, rear armor-piercing raven-beak fluke (-X),
 * and top thrusting spear spike.
 */
function buildIronthornBeardedBreachAxe(id, ctx) {
  const vs = 0.0074;
  const g = grid(68, 158, 24, vs);
  const cx = 28;
  const cz = 12;

  // Heavy iron pommel wedge + ashwood two-handed haft with twin leather grips (y = 3..128)
  turnStack(g, cx, cz, [[3, 3.6], [8, 2.8], [12, 3.2]], P.ironBlack, MAT_METAL);
  for (let y = 12; y <= 128; y += 1) {
    const inGrip = (y >= 20 && y <= 40) || (y >= 56 && y <= 76);
    const col = inGrip ? (y % 4 === 0 ? P.leatherCrimson : P.leatherBrown) : P.hickory;
    g.ellipsoid(cx, y, cz, inGrip ? 3.0 : 2.6, 1.0, inGrip ? 3.3 : 2.9, col, MAT_MATTE);
  }

  // Riveted black-iron langet cheek-straps armoring upper shaft (y = 78..126)
  for (const sz of [-3, 3]) {
    g.box(cx - 2, 78, cz + sz, cx + 2, 126, cz + sz, P.ironBlack, MAT_METAL);
    for (let ry = 82; ry <= 122; ry += 8) {
      g.set(cx, ry, cz + sz + Math.sign(sz), P.brassAged(cx, ry, cz), MAT_METAL);
    }
  }

  // Heavy forged-iron axe eye socket (y = 104..128) + top armor-piercing thrusting spike (y = 128..153)
  g.box(cx - 5, 104, cz - 4, cx + 6, 128, cz + 4, P.ironBlack, MAT_METAL);
  for (let y = 128; y <= 153; y += 1) {
    const r = Math.max(0.8, 3.6 * (1 - (y - 128) / 26));
    g.ellipsoid(cx, y, cz, r, 1.0, r * 0.85, y >= 140 ? P.steelMirror : P.steelMid, MAT_METAL);
  }

  // Deep shield-hooking bearded broad-axe blade on +X (x = cx+5..cx+32, beard dropping down to y = 76!)
  for (let y = 76; y <= 136; y += 1) {
    const u = (y - 76) / 60; // 0 (beard tip) .. 1 (upper horn)
    // Outer cutting arc bulges to cx + 32 around u = 0.55
    const xOuter = cx + 22 + Math.round(Math.sin(u * Math.PI * 0.95) * 10);
    // Inner beard cutout leaves a hooked throat gap between shaft (cx+3) and beard (xInner ~ cx+15) below y = 104!
    let xInner = cx + 5;
    if (y < 104) {
      const b = (104 - y) / 28;
      xInner = cx + 12 + Math.round(Math.sin(b * Math.PI * 0.75) * 7);
    } else if (y > 127) {
      xInner = cx + 6 + Math.round(((y - 127) / 9) * 10);
    }
    for (let x = xInner; x <= xOuter; x += 1) {
      const distEdge = xOuter - x;
      const halfThick = distEdge <= 2 ? 0 : distEdge <= 7 ? 1 : 2;
      const isCrimsonRune = distEdge === 8 && y >= 94 && y <= 122 && y % 2 === 0;
      const col = isCrimsonRune
        ? P.glowCrimson
        : distEdge <= 2
          ? P.steelMirror
          : distEdge <= 6
            ? P.steelBright
            : P.ironBlack;
      const mat = isCrimsonRune ? MAT_GLOW : MAT_METAL;
      g.box(x, y, cz - halfThick, x, y, cz + halfThick, col, mat);
    }
  }

  // Rear curved raven-beak armor-punching fluke on -X (x = 8..cx-5, y = 100..124)
  sweepLimb(
    g,
    [
      [cx - 5, 117, cz, 3.6, 5.0, 3.0],
      [cx - 13, 114, cz, 2.8, 3.4, 2.2],
      [cx - 19, 106, cz, 1.6, 1.8, 1.4],
    ],
    P.steelDark,
    MAT_METAL
  );
  strand(g, [[cx - 10, 118, cz], [cx - 20, 105, cz]], P.steelBright, 0.8, MAT_METAL);

  return finalizeGear(id, g, ctx);
}

/**
 * 13. c5_wt_shd_greyharbor_compass_brass_buckler (灰港罗盘浮雕黄铜决斗圆盾) — Y span >= 64
 * Upright naval teak-and-brass deck display chock holding a convex blued-steel & octagonal-rimmed
 * brass duelist buckler with 3D embossed 8-wind nautical compass star, blade-catching fluted umbo
 * set with glowing pelagic sea-glass, and rear shagreen fist-grip bar.
 */
function buildGreyharborCompassBrassBuckler(id, ctx) {
  const vs = 0.0056;
  const g = grid(84, 94, 40, vs);
  const cx = 42;
  const cy = 50;
  const cz = 20;

  // Compact Greyharbor carved teak & brass deck chock stand (y = 3..15) fused solidly to lower buckler rim
  g.box(cx - 18, 3, cz - 9, cx + 18, 7, cz + 9, P.walnutDark, MAT_MATTE);
  g.box(cx - 14, 7, cz - 7, cx + 14, 14, cz + 7, P.mahogany, MAT_MATTE);
  for (const sx of [-16, 16]) {
    g.box(cx + sx - 2, 3, cz - 8, cx + sx + 2, 9, cz + 8, P.brassAged, MAT_METAL);
  }

  // Convex octagonal-chamfered duelist buckler dish (radius R = 36 -> y spans 14..86, total Y span ~84 >> 64!)
  const R = 36;
  for (let dy = -R; dy <= R; dy += 1) {
    for (let dx = -R; dx <= R; dx += 1) {
      // Octagonal-rounded nautical buckler silhouette
      const octR = Math.max(
        Math.hypot(dx, dy),
        (Math.abs(dx) + Math.abs(dy)) * 0.755
      );
      if (octR > R) continue;
      const nr = octR / R;
      const dishDome = Math.round((1 - nr * nr) * 6.5);
      const zFront = cz + dishDome;
      const isOuterFlange = octR >= R - 3.2;
      const isInnerBand = Math.abs(octR - 22) <= 1.2;

      // Oak backing layer (-Z) + blued-steel / brass front plate (+Z)
      if (octR >= 10) {
        g.set(cx + dx, cy + dy, zFront - 2, P.walnutMid(cx + dx, cy + dy, zFront - 2), MAT_MATTE);
      }
      const frontCol = isOuterFlange || isInnerBand ? P.brassMain : P.steelDark;
      g.box(cx + dx, cy + dy, zFront - 1, cx + dx, cy + dy, zFront, frontCol, MAT_METAL);

      // Perimeter brass rivets around outer flange
      if (Math.abs(octR - (R - 1.6)) < 0.8 && (Math.round((Math.atan2(dy, dx) * 180) / Math.PI) + 360) % 30 < 4) {
        g.set(cx + dx, cy + dy, zFront + 1, P.brassGilt(cx + dx, cy + dy, zFront + 1), MAT_METAL);
      }
    }
  }

  // 3D Embossed 8-Point Nautical Wind-Rose Compass Star across front shield face (+Z)
  for (let p = 0; p < 8; p += 1) {
    const ang = (p * Math.PI) / 4;
    const len = p % 2 === 0 ? 31 : 23;
    for (let r = 8; r <= len; r += 1) {
      const halfW = Math.max(0.6, (1 - (r - 8) / (len - 7)) * (p % 2 === 0 ? 3.2 : 2.2));
      for (let w = -Math.ceil(halfW); w <= Math.ceil(halfW); w += 1) {
        if (Math.abs(w) > halfW) continue;
        const px = Math.round(cx + Math.cos(ang) * r - Math.sin(ang) * w);
        const py = Math.round(cy + Math.sin(ang) * r + Math.cos(ang) * w);
        const nr = Math.hypot(px - cx, py - cy) / R;
        const zStar = cz + Math.round((1 - nr * nr) * 6.5) + 1;
        const col = w === 0 ? P.brassGilt : P.brassAged;
        g.set(px, py, zStar, col(px, py, zStar), MAT_METAL);
      }
    }
  }

  // Central high fluted blade-catching brass umbo boss + pelagic sea-glass night-compass jewel (z = cz+6..cz+14)
  for (let dz = 5; dz <= 12; dz += 1) {
    const t = (dz - 5) / 7;
    const bossR = 9.5 * (1 - t * 0.62);
    g.ellipsoid(cx, cy, cz + dz, bossR, bossR, 1.0, dz % 2 === 0 ? P.brassGilt : P.brassMain, MAT_METAL);
  }
  g.ellipsoid(cx, cy, cz + 13, 3.4, 3.4, 1.6, P.glowCyan, MAT_GLOW);

  // Concave fist-hollow & navy shagreen-wrapped rear duel grip bar + leather forearm strap on -Z!
  g.box(cx - 2, cy - 13, cz - 5, cx + 2, cy + 13, cz - 3, P.leatherNavy, MAT_MATTE);
  for (const sy of [-12, 12]) {
    g.box(cx - 3, cy + sy - 2, cz - 5, cx + 3, cy + sy + 2, cz, P.brassMain, MAT_METAL);
  }
  strand(
    g,
    [
      [cx - 15, cy, cz - 1],
      [cx - 10, cy, cz - 7],
      [cx + 10, cy, cz - 7],
      [cx + 15, cy, cz - 1],
    ],
    P.leatherBrown,
    1.5,
    MAT_MATTE
  );

  return finalizeGear(id, g, ctx);
}

/**
 * 14. c5_wt_wep_steppe_wolfhead_recurved_chakram_whip (金帐狼首铜节铁骨朵短锤 / 狼首盘鞭月轮)
 * Braided crimson-oxhide grip, bronze wolf-fang guard, segmented bronze-collared haft, snarling
 * bronze steppe-wolf head jaws gripping a serrated crescent chakram war-wheel & studded core,
 * linked by a coiled braided rawhide whip-lash spiraling solidly around the shaft (`0 DISCONNECTED`!).
 */
function buildSteppeWolfheadChakramWhip(id, ctx) {
  const vs = 0.0064;
  const g = grid(62, 126, 34, vs);
  const cx = 31;
  const cz = 17;

  // Bronze wolf-loop pommel + braided crimson-oxhide cavalry grip (y = 3..34)
  turnStack(g, cx, cz, [[3, 2.5], [7, 4.2], [11, 3.0]], P.bronzeWarm, MAT_METAL);
  for (let y = 11; y <= 34; y += 1) {
    const braid = (y % 3 === 0);
    g.ellipsoid(cx, y, cz, 3.1, 1.0, 3.1, braid ? P.leatherBurgundy : P.leatherCrimson, MAT_MATTE);
  }

  // Wolf-fang bronze hand-guard disc (y = 34..39) + segmented bamboo-joint bronze-iron shaft (y = 39..74)
  turnStack(g, cx, cz, [[34, 4.0], [37, 7.2], [39, 4.0]], P.brassGilt, MAT_METAL);
  for (let y = 39; y <= 74; y += 1) {
    const node = y % 9 === 0;
    g.ellipsoid(
      cx,
      y,
      cz,
      node ? 3.8 : 2.8,
      1.0,
      node ? 3.8 : 2.8,
      node ? P.brassGilt : P.ironBlack,
      MAT_METAL
    );
  }

  // Sculpted Snarling Bronze Steppe-Wolf Head Collar at y = 73..89 with glowing turquoise eyes & fangs!
  sweepLimb(
    g,
    [
      [cx, 73, cz, 4.5, 3.0, 4.5],
      [cx, 80, cz + 1, 5.2, 4.5, 5.5],
      [cx, 86, cz, 4.4, 3.8, 5.0],
    ],
    P.bronzeWarm,
    MAT_METAL
  );
  for (const sx of [-3, 3]) {
    strand(g, [[cx + sx, 83, cz - 2], [cx + sx * 1.4, 89, cz - 3]], P.brassAged, 1.1, MAT_METAL);
    g.set(cx + sx + Math.sign(sx), 82, cz + 4, P.glowTurquoise(cx, 82, cz), MAT_GLOW);
    // Upper fangs biting upward into the war-chakram / mace head
    strand(g, [[cx + sx, 86, cz + 3], [cx + sx, 91, cz + 3]], P.boneIvory, 0.9, MAT_MATTE);
  }

  // Serrated recurved steel-and-bronze war-chakram wheel & studded bulava core (center y = 102, R = 17 -> y up to 121!)
  const wheelCy = 102;
  g.ellipsoid(cx, wheelCy, cz, 6.5, 7.5, 6.5, P.ironBlack, MAT_METAL);
  for (const deg of [0, 60, 120, 180, 240, 300]) {
    const rad = (deg * Math.PI) / 180;
    g.ellipsoid(
      Math.round(cx + Math.cos(rad) * 6.5),
      wheelCy,
      Math.round(cz + Math.sin(rad) * 6.5),
      1.6,
      1.6,
      1.6,
      P.brassGilt,
      MAT_METAL
    );
  }
  // Connect wolf jaws directly to central core via vertical bronze crossbar
  g.box(cx - 2, 85, cz - 2, cx + 2, 119, cz + 2, P.bronzeWarm, MAT_METAL);
  g.box(cx - 15, wheelCy - 2, cz - 1, cx + 15, wheelCy + 2, cz + 1, P.bronzeWarm, MAT_METAL);

  // Serrated outer crescent-chakram steel blade band (R = 13..18) with recurved wolf-tooth barbs!
  for (let deg = 0; deg < 360; deg += 3) {
    const rad = (deg * Math.PI) / 180;
    const barb = deg % 24 === 0 ? 2.6 : deg % 24 === 12 ? 1.2 : 0;
    for (let r = 12; r <= 17 + barb; r += 1) {
      const px = Math.round(cx + Math.cos(rad) * r);
      const py = Math.round(wheelCy + Math.sin(rad) * r);
      const isBladeEdge = r >= 15;
      g.box(
        px,
        py,
        cz - (isBladeEdge ? 0 : 1),
        px,
        py,
        cz + (isBladeEdge ? 0 : 1),
        isBladeEdge ? P.steelMirror : P.steelDark,
        MAT_METAL
      );
    }
  }

  // Coiled braided crimson-rawhide whip-lash spiraling from guard (y=38) around shaft and locking into chakram wheel!
  const whipPts = [];
  for (let s = 0; s <= 36; s += 1) {
    const t = s / 36;
    const ang = t * Math.PI * 3.5;
    const radR = 5.2 + Math.sin(t * Math.PI) * 5.5;
    const wx = clampCoord(cx + Math.cos(ang) * radR, 4, g.dimX - 5);
    const wy = clampCoord(38 + t * 54, 10, g.dimY - 5);
    const wz = clampCoord(cz + Math.sin(ang) * Math.min(8.5, radR), 4, g.dimZ - 5);
    whipPts.push([wx, wy, wz]);
  }
  whipPts.push([cx + 13, wheelCy - 5, cz]);
  strand(g, whipPts, P.leatherCrimson, 1.3, MAT_MATTE);

  return finalizeGear(id, g, ctx);
}

/**
 * 15. c5_wt_wep_astral_starchart_scribe_rapier (星陨刻度护篮星轨刺剑)
 * Faceted meteoric-silver sapphire pommel, silver-wire indigo grip, 3D armillary-astrolabe swept-hilt
 * cage basket of graduated brass meridian & equatorial arcs, S-curved silver quillons, and long
 * diamond-section meteoric-steel rapier blade engraved with glowing star-chart ticks.
 */
function buildAstralStarchartScribeRapier(id, ctx) {
  const vs = 0.0068;
  const g = grid(52, 170, 44, vs);
  const cx = 26;
  const cz = 22;

  // Faceted meteoric-silver counterweight pommel with glowing star-sapphire core (y = 3..13)
  turnStack(g, cx, cz, [[3, 1.8], [8, 4.6], [13, 2.8]], P.starSilver, MAT_METAL);
  g.ellipsoid(cx, 8, cz + 4, 1.8, 2.2, 1.2, P.glowAstral, MAT_GLOW);
  g.ellipsoid(cx, 8, cz - 4, 1.8, 2.2, 1.2, P.glowAstral, MAT_GLOW);

  // Indigo-shagreen & twisted silver-wire grip (y = 13..35)
  for (let y = 13; y <= 35; y += 1) {
    const wire = y % 3 === 0;
    g.ellipsoid(
      cx,
      y,
      cz,
      wire ? 2.7 : 2.4,
      1.0,
      wire ? 2.9 : 2.6,
      wire ? P.starSilver : P.leatherNavy,
      wire ? MAT_METAL : MAT_MATTE
    );
  }

  // 3D Armillary-Astrolabe Swept-Hilt Basket Guard (center y = 32, R = 11..13) + S-curved quillons (y = 36)
  // Knuckle-bow sweeping from pommel (y = 11) around +X to crossguard (y = 37)
  sweepLimb(
    g,
    [
      [cx + 2, 11, cz, 1.4, 1.4, 1.4],
      [cx + 12, 18, cz, 1.5, 1.5, 1.5],
      [cx + 14, 28, cz, 1.5, 1.5, 1.5],
      [cx + 8, 37, cz, 1.6, 1.6, 1.6],
    ],
    P.brassGilt,
    MAT_METAL
  );

  // Three intersecting 3D graduated brass armillary guard arcs (XY plane, YZ plane, tilted 45-deg ecliptic plane)
  const basketCy = 34;
  for (let deg = -20; deg <= 200; deg += 6) {
    const rad = (deg * Math.PI) / 180;
    // Cup guard shell ribs
    const ax1 = Math.round(cx + Math.cos(rad) * 11.5);
    const ay1 = Math.round(basketCy + Math.sin(rad) * 9.5);
    g.ellipsoid(ax1, ay1, cz + 6, 1.2, 1.2, 1.2, P.brassGilt, MAT_METAL);
    g.ellipsoid(ax1, ay1, cz - 6, 1.2, 1.2, 1.2, P.brassGilt, MAT_METAL);
  }
  for (let deg = 0; deg < 360; deg += 6) {
    const rad = (deg * Math.PI) / 180;
    // Equatorial brass astrolabe band at y = 36..38
    const ex = Math.round(cx + Math.cos(rad) * 11.5);
    const ez = Math.round(cz + Math.sin(rad) * 10.5);
    g.ellipsoid(ex, 37, ez, 1.3, 1.3, 1.3, deg % 30 === 0 ? P.starSilver : P.brassMain, MAT_METAL);
    // Tilted ecliptic star-track hoop
    const ty = Math.round(basketCy + Math.sin(rad) * 7.5);
    g.ellipsoid(ex, ty, ez, 1.1, 1.1, 1.1, P.brassGilt, MAT_METAL);
  }
  // Pierced star-cup base plate at y = 36..38 uniting grip, blade ricasso, and armillary hoops
  for (let dz = -10; dz <= 10; dz += 1) {
    for (let dx = -11; dx <= 11; dx += 1) {
      const r = Math.hypot(dx / 11, dz / 10);
      if (r <= 1.0 && (r <= 0.42 || r >= 0.82 || Math.abs(dx) <= 1 || Math.abs(dz) <= 1)) {
        g.set(cx + dx, 37, cz + dz, P.starSilver(cx + dx, 37, cz + dz), MAT_METAL);
      }
    }
  }

  // Sweeping S-curved silver quillons extending to x = cx +/- 18
  sweepLimb(
    g,
    [
      [cx - 18, 33, cz, 1.4, 1.6, 1.4],
      [cx - 9, 37, cz, 1.6, 1.6, 1.6],
      [cx + 9, 37, cz, 1.6, 1.6, 1.6],
      [cx + 18, 41, cz, 1.4, 1.6, 1.4],
    ],
    P.starSilver,
    MAT_METAL
  );
  g.ellipsoid(cx, 38, cz + 11, 1.6, 1.6, 1.3, P.glowAstral, MAT_GLOW);

  // Ricasso (y = 38..48) + Long rigid diamond-section meteoric-steel rapier blade (y = 48..166)
  g.box(cx - 2, 38, cz - 1, cx + 2, 48, cz + 1, P.steelDark, MAT_METAL);
  for (let y = 48; y <= 166; y += 1) {
    const t = (y - 48) / 118;
    const halfW = t < 0.72 ? 2 : t < 0.92 ? 1 : 0;
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const isSpine = dx === 0;
      const isStarTick = isSpine && y <= 148 && y % 9 === 0;
      const zSpan = isSpine && t < 0.85 ? 1 : 0;
      const col = isStarTick ? P.glowAstral : isSpine ? P.steelDark : P.steelMirror;
      const mat = isStarTick ? MAT_GLOW : MAT_METAL;
      g.box(cx + dx, y, cz - zSpan, cx + dx, y, cz + zSpan, col, mat);
    }
  }

  return finalizeGear(id, g, ctx);
}

/* ============================================================================
 * PART 2 UPGRADE REGISTRY (15 Entries -> Combining with Part 1 for 30/30 Total)
 * ========================================================================== */

export const V3_PART2_WEAPON_SPECS = Object.freeze({
  // 3 Classical Multi-Civilization Musical Instruments
  c2_wep_inst_steppe_carved_morin_khuur: Object.freeze({
    vs: 0.0070,
    build: buildSteppeCarvedMorinKhuur,
    span: Object.freeze([59, 142, 21]),
  }),
  c2_wep_inst_greyharbor_pearl_concertina: Object.freeze({
    vs: 0.0054,
    build: buildGreyharborPearlConcertina,
    span: Object.freeze([47, 89, 33]),
  }),
  c2_wep_inst_clockwork_polyphonic_hurdy_gurdy: Object.freeze({
    vs: 0.0064,
    build: buildClockworkPolyphonicHurdyGurdy,
    span: Object.freeze([37, 126, 15]),
  }),

  // 6 Daily Artisan Workshop Tools
  c5_wt_tool_joiner_tension_frame_saw: Object.freeze({
    vs: 0.0064,
    build: buildJoinerTensionFrameSaw,
    span: Object.freeze([53, 126, 10]),
  }),
  c5_wt_tool_forgesmith_tongs_crosspeen_set: Object.freeze({
    vs: 0.0064,
    build: buildForgesmithTongsCrosspeenSet,
    span: Object.freeze([47, 121, 15]),
  }),
  c5_wt_tool_apothecary_brass_herb_shears: Object.freeze({
    vs: 0.0054,
    build: buildApothecaryBrassHerbShears,
    span: Object.freeze([40, 105, 13]),
  }),
  c5_wt_tool_prospector_compass_geode_pick: Object.freeze({
    vs: 0.0068,
    build: buildProspectorCompassGeodePick,
    span: Object.freeze([54, 123, 10]),
  }),
  c5_wt_tool_baker_carved_oak_oven_peel: Object.freeze({
    vs: 0.0074,
    build: buildBakerCarvedOakOvenPeel,
    span: Object.freeze([39, 155, 11]),
  }),
  c5_wt_tool_clockmaker_archimedes_hand_drill: Object.freeze({
    vs: 0.0054,
    build: buildClockmakerArchimedesHandDrill,
    span: Object.freeze([30, 114, 15]),
  }),

  // 6 Six-Polity Cultural Signature Weapons & Shield
  c5_wt_wep_morningstar_flanged_sun_mace: Object.freeze({
    vs: 0.0066,
    build: buildMorningstarFlangedSunMace,
    span: Object.freeze([35, 127, 35]),
  }),
  c5_wt_wep_emerald_twin_crescent_glaive: Object.freeze({
    vs: 0.0082,
    build: buildEmeraldTwinCrescentGlaive,
    span: Object.freeze([35, 165, 9]),
  }),
  c5_wt_wep_ironthorn_bearded_breach_axe: Object.freeze({
    vs: 0.0074,
    build: buildIronthornBeardedBreachAxe,
    span: Object.freeze([53, 152, 9]),
  }),
  c5_wt_shd_greyharbor_compass_brass_buckler: Object.freeze({
    vs: 0.0056,
    build: buildGreyharborCompassBrassBuckler,
    span: Object.freeze([73, 84, 24]),
  }),
  c5_wt_wep_steppe_wolfhead_recurved_chakram_whip: Object.freeze({
    vs: 0.0064,
    build: buildSteppeWolfheadChakramWhip,
    span: Object.freeze([39, 119, 19]),
  }),
  c5_wt_wep_astral_starchart_scribe_rapier: Object.freeze({
    vs: 0.0068,
    build: buildAstralStarchartScribeRapier,
    span: Object.freeze([39, 164, 24]),
  }),
});

export const PART2_WEAPON_TARGET_IDS = Object.freeze(Object.keys(V3_PART2_WEAPON_SPECS));

export function upgradePart2WeaponToolInstrumentEntry(entry) {
  if (!entry) return entry;
  const spec = V3_PART2_WEAPON_SPECS[entry.id];
  if (!spec) return entry;
  return upgrade(entry, spec.build, spec.vs, spec.span);
}
