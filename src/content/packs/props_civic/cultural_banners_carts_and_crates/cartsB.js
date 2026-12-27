/**
 * @file src/content/packs/props_civic/cultural_banners_carts_and_crates/cartsB.js
 * Remaining 2 regional trade-road sledge & alpine expedition sled builders
 * for `pack_cultural_banners_carts_and_crates` (`vs = 0.03m`):
 *   4. trd_steppe_nomad_yurt_pack_sledge       (84 x 48 x 50 -> 2.52 x 1.44 x 1.50m)
 *   5. trd_alpine_ironthorn_supply_dog_sled    (84 x 44 x 44 -> 2.52 x 1.32 x 1.32m)
 *
 * Pure JS, zero three imports, zero matte fallback, zero static fluids,
 * strictly 6-connected runners, poles, snowshoes, ice-axe & lantern chain,
 * grounded y === 0.
 */

import {
  VOXEL_SIZE,
  boxSafe,
  clearBoxSafe,
  drawBeam6,
  drawCylinderY,
  drawCylinderZ,
  drawLanternCage,
  finishTrd,
  lerp,
  makeTrdGrid,
  makeTrdPalettes,
  setSafe,
} from './cartsA.js';

// ============================================================================
// 4. trd_steppe_nomad_yurt_pack_sledge (84 x 48 x 50 -> 2.52 x 1.44 x 1.50m)
//    Carved cedar steppe travois/drag-sledge stacked with rolled striped
//    crimson/ochre felt carpets, bundled yurt lattice poles, leather packs
//    & brass tea kettle (neutral_steppe_nomad_khanate).
// ============================================================================
export function buildSteppeNomadYurtPackSledge(ctx = {}) {
  const id = 'trd_steppe_nomad_yurt_pack_sledge';
  const mats = [
    'timber', 'endgrain', 'brass', 'iron',
    'fabric', 'silk', 'fur', 'thatch', 'glaze',
  ];
  const g = makeTrdGrid(84, 48, 50, mats, VOXEL_SIZE);
  const P = makeTrdPalettes();

  // 1. Twin carved cedar steppe drag-sledge runners (flat contact y = 0..2, x = 20..76)
  for (const [rz0, rz1, outerFace] of [[7, 10, 7], [39, 42, 42]]) {
    const rMid = (rz0 + rz1) * 0.5;
    // Flat grounded glide sole with forged iron wear shoe underneath
    boxSafe(g, 20, 0, rz0, 76, 0, rz1, P.ironDark, 'iron');
    boxSafe(g, 20, 1, rz0, 76, 3, rz1, P.cedarXY, 'timber');
    // Carved crimson/ochre geometric scroll inlay band along outer runner face
    for (let x = 24; x <= 72; x += 6) {
      boxSafe(g, x, 2, outerFace, x + 2, 2, outerFace, P.cedarRed, 'timber');
      setSafe(g, x + 4, 2, outerFace, P.brass, 'brass');
    }
    // Graceful sweeping upturned front prow horn (x = 20 -> x = 2, y = 2 -> y = 24)
    const prowPts = [
      [20, 2, rMid],
      [12, 4, rMid],
      [7, 9, rMid],
      [4, 16, rMid],
      [3, 23, rMid],
    ];
    for (let i = 0; i < prowPts.length - 1; i += 1) {
      drawBeam6(g, prowPts[i], prowPts[i + 1], 1.75 - i * 0.12, 1.65 - i * 0.12, P.cedarXY, 'timber');
    }
    // Carved gilded bronze horse-crest finial cap & braided crimson tassel hanging from prow ring
    boxSafe(g, 1, 22, rz0, 5, 25, rz1, P.brass, 'brass');
    boxSafe(g, 0, 24, Math.round(rMid) - 1, 3, 26, Math.round(rMid) + 1, P.brassBright, 'brass');
    // Thick 2-vox crimson braided tassel anchored directly to bottom of bronze collar
    drawBeam6(g, [2, 22, rMid], [2, 16, rMid], 1.0, 1.15, P.crimsonBright, 'silk');
    boxSafe(g, 1, 14, Math.round(rMid) - 1, 3, 16, Math.round(rMid) + 1, P.ochreFelt, 'silk');

    // Subtle upturned rear travois tail-kick reaching x = 83 (exact 84 vox = 2.52m!)
    drawBeam6(g, [75, 2, rMid], [82, 6, rMid], 1.55, 1.25, P.cedarDark, 'timber');
    boxSafe(g, 81, 5, rz0, 83, 8, rz1, P.iron, 'iron');
  }

  // Front harness yoke crossbar joining both upturned runner prows + leather tug loop
  boxSafe(g, 9, 11, 6, 13, 14, 43, P.cedarDark, 'timber');
  boxSafe(g, 8, 11, 21, 14, 14, 28, P.brass, 'brass');
  drawBeam6(g, [8, 12, 13], [3, 12, 24], 1.05, 1.05, P.leatherTan, 'fur');
  drawBeam6(g, [8, 12, 36], [3, 12, 24], 1.05, 1.05, P.leatherTan, 'fur');

  // 2. Stanchion posts, rawhide lashings & elevated slotted cedar cargo deck (y = 10..12)
  const stanchionXs = [23, 38, 54, 70];
  for (const sx of stanchionXs) {
    for (const sz of [8, 41]) {
      boxSafe(g, sx - 1, 3, sz - 1, sx + 2, 11, sz + 1, P.cedarDark, 'timber');
      // Rawhide binding collar mid-post
      boxSafe(g, sx - 1, 6, sz - 2, sx + 2, 8, sz + 2, P.leather, 'fur');
    }
    // Heavy transverse cross-beam girder under deck
    boxSafe(g, sx - 1, 9, 5, sx + 2, 11, 44, P.cedarDark, 'timber');
  }
  // Longitudinal side deck rails (flared slightly outward at sides)
  boxSafe(g, 19, 11, 4, 74, 13, 7, P.cedarXY, 'timber');
  boxSafe(g, 19, 11, 42, 74, 13, 45, P.cedarXY, 'timber');
  // Slotted cedar deck floor planks spanning x = 19..74, z = 6..43
  boxSafe(g, 19, 11, 6, 74, 11, 43, P.cedarDark, 'timber');
  for (let x = 19; x <= 74; x += 4) {
    const xe = Math.min(74, x + 2);
    boxSafe(g, x, 12, 5, xe, 12, 44, P.cedarXY, 'timber');
  }
  // Flared side-rail cribbing stakes & top rail spanning z = 1..48 (brass tie rings hit exact 0..49 -> 1.50m!)
  for (const sx of [21, 35, 50, 66]) {
    drawBeam6(g, [sx, 12, 5], [sx, 26, 2], 1.15, 1.05, P.cedarXY, 'timber');
    drawBeam6(g, [sx, 12, 44], [sx, 26, 47], 1.15, 1.05, P.cedarXY, 'timber');
    // Outer brass rosette tie bosses reaching exact z = 0 & z = 49
    boxSafe(g, sx - 1, 20, 0, sx + 1, 22, 2, P.brassBright, 'brass');
    boxSafe(g, sx - 1, 20, 47, sx + 1, 22, 49, P.brassBright, 'brass');
  }
  // Continuous upper flared side rails
  boxSafe(g, 20, 24, 1, 68, 26, 3, P.cedarRed, 'timber');
  boxSafe(g, 20, 24, 46, 68, 26, 48, P.cedarRed, 'timber');
  // Front & rear deck tie-bars
  boxSafe(g, 19, 13, 6, 22, 21, 43, P.cedarXY, 'timber');
  boxSafe(g, 19, 20, 6, 22, 22, 43, P.cedarRed, 'timber');
  // Diagonal rope side lashings lacing cribbing rails
  for (const sz of [2, 47]) {
    drawBeam6(g, [21, 13, sz + (sz < 25 ? 2 : -2)], [35, 25, sz], 0.9, 0.9, P.rope, 'thatch');
    drawBeam6(g, [35, 13, sz + (sz < 25 ? 2 : -2)], [50, 25, sz], 0.9, 0.9, P.rope, 'thatch');
    drawBeam6(g, [50, 13, sz + (sz < 25 ? 2 : -2)], [66, 25, sz], 0.9, 0.9, P.rope, 'thatch');
  }

  // 3. Yurt diamond scissor-lattice khana wall frame strapped along -Z side rail
  for (let i = 0; i < 4; i += 1) {
    const x0 = 23 + i * 10;
    drawBeam6(g, [x0, 13, 4], [x0 + 14, 29, 4], 0.85, 0.85, P.cedarRed, 'timber');
    drawBeam6(g, [x0 + 14, 13, 4], [x0, 29, 4], 0.85, 0.85, P.cedarRed, 'timber');
  }

  // 4. Tooled leather nomad saddlebags & pack chests (front & rear deck)
  const drawLeatherPack = (x0, y0, z0, x1, y1, z1) => {
    boxSafe(g, x0, y0, z0, x1, y1, z1, P.leather, 'fur');
    // Rounded bulging lid + dark leather cinch straps + brass buckles
    boxSafe(g, x0 + 1, y1, z0 + 1, x1 - 1, y1 + 1, z1 - 1, P.leatherTan, 'fur');
    for (const sz of [z0 + 4, z1 - 4]) {
      boxSafe(g, x0, y0, sz - 1, x1, y1 + 2, sz + 1, P.leatherDark, 'fur');
      boxSafe(g, x0 - 1, Math.round((y0 + y1) * 0.5), sz - 1, x1 + 1, Math.round((y0 + y1) * 0.5) + 1, sz + 1, P.brassBright, 'brass');
    }
    // Iron corner studs
    for (const sx of [x0, x1]) {
      for (const sz of [z0, z1]) {
        boxSafe(g, sx, y0, sz, sx, y0 + 2, sz, P.iron, 'iron');
      }
    }
  };
  drawLeatherPack(22, 13, 9, 34, 24, 39);
  drawLeatherPack(60, 13, 10, 72, 24, 38);

  // Thick rolled grey-silver wolf fur pelt strapped atop rear leather pack (smooth organic longitudinal wave streaks!)
  drawCylinderZ(g, 66, 29, 8, 40, 4.4, (x, y, z) => {
    const wave = Math.sin(z * 0.32 + Math.atan2(y - 29, x - 66) * 2.0) * 0.7 + Math.cos(z * 0.65 - x * 0.25) * 0.35;
    if (wave > 0.42) return P.wolfFurLight(x, y, z);
    if (wave > -0.25) return P.wolfFurMid(x, y, z);
    return P.wolfFur(x, y, z);
  }, 'fur');
  for (const sz of [14, 34]) {
    drawCylinderZ(g, 66, 29, sz - 1, sz + 1, 4.8, P.leatherDark, 'fur');
    boxSafe(g, 64, 33, sz - 1, 68, 34, sz + 1, P.brassBright, 'brass');
  }

  // 5. Rolled striped crimson / ochre felt carpets (hero mid-deck stack across Z!)
  const drawFeltCarpetZ = (cx, cy, z0, z1, r, primaryFn, stripeFn, accentFn) => {
    const ir = Math.ceil(r + 0.5);
    for (let z = z0; z <= z1; z += 1) {
      const isEnd = z <= z0 + 1 || z >= z1 - 1;
      const band = Math.floor((z - z0) / 4) % 4;
      for (let dy = -ir; dy <= ir; dy += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          const d = Math.hypot(dx, dy);
          if (d > r + 0.14) continue;
          if (isEnd) {
            // Unmistakable concentric spiral rolled felt cross-section visible on +Z/-Z!
            const ring = Math.floor(d * 1.15) % 3;
            const colFn = ring === 0 ? P.linenIvory : (ring === 1 ? primaryFn : stripeFn);
            setSafe(g, cx + dx, cy + dy, z, colFn, 'fabric');
          } else {
            const diamond = Math.abs((Math.round(Math.atan2(dy, dx) * 3) + z) % 4) === 0;
            const colFn = band === 0 ? primaryFn : (band === 1 ? stripeFn : (band === 2 ? (diamond ? accentFn : primaryFn) : P.linenIvory));
            setSafe(g, cx + dx, cy + dy, z, colFn, band === 1 || band === 3 ? 'silk' : 'fabric');
          }
        }
      }
    }
  };
  // Base pair of rolled carpets spanning deck across cribbing rails (z = 4..45)
  drawFeltCarpetZ(40, 18, 4, 45, 5.2, P.crimsonSilk, P.ochreFelt, P.linenIvory);
  drawFeltCarpetZ(52, 18, 5, 44, 5.1, P.ochreFelt, P.indigoSilk, P.crimsonBright);
  // Hero third striped crimson/ochre felt carpet stacked high on saddle (y = 26 -> 32)
  drawFeltCarpetZ(46, 27, 3, 46, 5.1, P.crimsonBright, P.goldTrim, P.indigoSilk);
  // Heavy leather cinch straps & brass buckles binding carpets straight down to side deck rails
  for (const czBelt of [12, 37]) {
    drawBeam6(g, [34, 13, czBelt], [39, 32, czBelt], 1.0, 1.0, P.leatherDark, 'fur');
    drawBeam6(g, [39, 32, czBelt], [53, 32, czBelt], 1.0, 1.0, P.leatherDark, 'fur');
    drawBeam6(g, [53, 32, czBelt], [58, 13, czBelt], 1.0, 1.0, P.leatherDark, 'fur');
    boxSafe(g, 45, 31, czBelt - 1, 47, 33, czBelt + 1, P.brassBright, 'brass');
  }

  // 6. Bundled diagonal yurt roof poles (uni) soaring from rear deck up to y = 47 (exact 1.44m!)
  const poleOffsets = [
    [0, 0], [0, 3], [0, -3], [2, 1.5], [2, -1.5], [-2, 1.5], [-2, -1.5],
  ];
  for (let i = 0; i < poleOffsets.length; i += 1) {
    const [oy, oz] = poleOffsets[i];
    const pStart = [77, 17 + oy, 18 + oz];
    const pEnd = [14, 44 + Math.round(oy * 0.8), 21 + oz];
    const isEndColor = (x, y, z, t) => (t > 0.87 ? P.cedarRed(x, y, z) : (t < 0.08 ? P.endgrain(x, y, z) : (i % 2 === 0 ? P.cedarXY(x, y, z) : P.oakLight(x, y, z))));
    drawBeam6(g, pStart, pEnd, 1.05, 0.9, isEndColor, 'timber');
    // Turquoise-glazed steppe tip caps on high leading pole tips & crisp staggered endgrain butt discs
    if (i % 3 === 0) {
      boxSafe(g, pEnd[0] - 1, pEnd[1] - 1, pEnd[2] - 1, pEnd[0] + 1, pEnd[1] + 1, pEnd[2] + 1, P.glazeTeal, 'glaze');
    }
    const stag = (i % 2) === 0 ? 0 : -1;
    boxSafe(g, pStart[0] + stag, pStart[1], pStart[2], pStart[0] + stag, pStart[1] + 1, pStart[2] + 1, i % 2 === 0 ? P.endgrain : P.endgrainDark, 'endgrain');
  }
  // Ensure exact top Y = 47 (48 vox = 1.44m!) on crowning roof-pole leather wrap & turquoise tip
  boxSafe(g, 13, 45, 20, 17, 47, 23, P.cedarRed, 'timber');
  boxSafe(g, 14, 46, 19, 16, 47, 21, P.glazeTeal, 'glaze');
  // 3 heavy dark leather binding collars gripping the bundled poles tightly
  for (const t of [0.18, 0.5, 0.82]) {
    const bx = Math.round(lerp(77, 14, t));
    const by = Math.round(lerp(17, 44, t));
    const bz = Math.round(lerp(18, 21, t));
    boxSafe(g, bx - 2, by - 4, bz - 5, bx + 2, by + 4, bz + 5, P.leatherDark, 'fur');
    boxSafe(g, bx - 1, by + 4, bz - 2, bx + 1, by + 5, bz + 2, P.brassBright, 'brass');
  }
  // Support crutch post bracing pole bundle straight down into rear leather pack & mid carpets
  boxSafe(g, 64, 24, 15, 68, 30, 21, P.cedarDark, 'timber');
  boxSafe(g, 44, 30, 16, 48, 35, 23, P.leather, 'fur');

  // 7. Gleaming brass steppe tea kettle (samovar / ewer) perched prominently on front-right pack (+Z hero!)
  const kx = 28;
  const ky = 26;
  const kz = 33;
  // Carved cedar serving tray resting squarely atop front leather pack
  boxSafe(g, kx - 6, ky - 1, kz - 7, kx + 6, ky, kz + 6, P.cedarDark, 'timber');
  // Footed flared brass kettle belly
  drawCylinderY(g, kx, ky + 1, ky + 2, kz, 3.3, P.brassDark, 'brass');
  drawCylinderY(g, kx, ky + 3, ky + 7, kz, 4.1, P.brass, 'brass');
  drawCylinderY(g, kx, ky + 5, ky + 6, kz, 4.4, P.brassBright, 'brass');
  drawCylinderY(g, kx, ky + 8, ky + 9, kz, 3.1, P.brassDark, 'brass');
  // Domed finial lid
  drawCylinderY(g, kx, ky + 10, ky + 10, kz, 2.3, P.brassBright, 'brass');
  boxSafe(g, kx - 1, ky + 11, kz - 1, kx + 1, ky + 12, kz + 1, P.brassBright, 'brass');
  // Sweeping S-curved spout projecting forward (-X)
  drawBeam6(g, [kx - 3, ky + 4, kz], [kx - 8, ky + 9, kz], 1.15, 0.9, P.brassBright, 'brass', { bendY: -1.5 });
  // Tall arched overhead carrying handle (2-vox thick!)
  drawBeam6(g, [kx, ky + 8, kz - 4], [kx, ky + 16, kz], 0.95, 0.95, P.brassDark, 'brass', { bendZ: -1 });
  drawBeam6(g, [kx, ky + 16, kz], [kx, ky + 8, kz + 4], 0.95, 0.95, P.brassDark, 'brass', { bendZ: 1 });
  // Small turquoise-glazed tea bowl nested beside brass kettle (>= 2x2x2 for LOD1!)
  drawCylinderY(g, kx + 1, ky + 1, ky + 3, kz - 6, 2.1, P.glazeTeal, 'glaze');
  clearBoxSafe(g, kx, ky + 3, kz - 7, kx + 2, ky + 3, kz - 5);

  return finishTrd(id, g, ctx, { polityId: 'neutral_steppe_nomad_khanate' });
}

// ============================================================================
// 5. trd_alpine_ironthorn_supply_dog_sled (84 x 44 x 44 -> 2.52 x 1.32 x 1.32m)
//    Curved larch-runner mountain snow-sled lashed with fur-wrapped supply
//    crates, wooden snowshoes, iron ice-axe & hanging blue-flame brass
//    storm-lantern (emissive_rune) (marches_ironthorn).
// ============================================================================
export function buildAlpineIronthornSupplyDogSled(ctx = {}) {
  const id = 'trd_alpine_ironthorn_supply_dog_sled';
  const mats = [
    'timber', 'endgrain', 'iron', 'forged_metal', 'brass',
    'fabric', 'fur', 'thatch', 'snow', 'glass', 'emissive_rune',
  ];
  const g = makeTrdGrid(84, 44, 44, mats, VOXEL_SIZE);
  const P = makeTrdPalettes();

  // 1. Twin curved larch-wood ski runners (flat sole x = 18..82, y = 0..2, iron wear-strips y = 0)
  for (const [rz0, rz1] of [[5, 8], [35, 38]]) {
    const rMid = (rz0 + rz1) * 0.5;
    // Flat iron-shod snow runner grounded at y = 0..2
    boxSafe(g, 18, 0, rz0, 82, 0, rz1, P.ironDark, 'iron');
    boxSafe(g, 18, 1, rz0, 82, 2, rz1, P.larchXY, 'timber');
    // Subtle upturned rear tail chamfer reaching x = 83 (exact 84 vox = 2.52m!)
    boxSafe(g, 80, 1, rz0, 83, 3, rz1, P.larchDark, 'timber');
    // Sweeping front curved brush-bow arc curving smoothly up & back into nose bar
    const bowPts = [
      [18, 1.5, rMid],
      [10, 3.0, rMid],
      [4, 8.0, rMid],
      [3, 14.0, rMid],
      [8, 18.0, rMid],
      [18, 17.5, rMid],
    ];
    for (let i = 0; i < bowPts.length - 1; i += 1) {
      drawBeam6(g, bowPts[i], bowPts[i + 1], 1.5, 1.4, P.larchXY, 'timber');
    }
    // Iron front-bow reinforcement strap + alpine snow dust resting along runner toe
    boxSafe(g, 3, 13, rz0, 6, 15, rz1, P.iron, 'iron');
    boxSafe(g, 10, 3, rz0, 16, 4, rz1, P.snow, 'snow');
    boxSafe(g, 74, 3, rz0, 79, 3, rz1, P.snowShade, 'snow');
  }

  // Front horizontal rounded brush-bow bumper bar + forged-iron tow bridle ring reaching x = 0
  boxSafe(g, 2, 13, 5, 5, 15, 38, P.larchDark, 'timber');
  boxSafe(g, 0, 13, 19, 3, 15, 24, P.iron, 'iron');
  // Coiled braided hemp gangline lead rope slung cleanly over brush-bow front
  for (let i = 0; i <= 12; i += 1) {
    const t = i / 12;
    const z = lerp(12, 31, t);
    const x = 3 + Math.sin(t * Math.PI) * 3.0;
    const y = 14 - Math.sin(t * Math.PI) * 3.0;
    boxSafe(g, Math.round(x), Math.round(y), Math.round(z), Math.round(x) + 1, Math.round(y) + 1, Math.round(z) + 1, P.rope, 'thatch');
  }

  // 2. Five pairs of vertical larch stanchions, diagonal lashings & slatted cargo bed (y = 7..9)
  const stanchionXs = [21, 32, 43, 54, 65];
  for (const sx of stanchionXs) {
    for (const sz of [6, 37]) {
      boxSafe(g, sx - 1, 2, sz - 1, sx + 1, 17, sz + 1, P.larchDark, 'timber');
      // Rawhide/leather joint lashings
      boxSafe(g, sx - 1, 7, sz - 1, sx + 1, 9, sz + 1, P.leatherDark, 'fur');
    }
    // Cross-bench deck beam spanning between runners
    boxSafe(g, sx - 1, 7, 5, sx + 1, 8, 38, P.larchDark, 'timber');
  }
  // Slatted curved cargo basket bed planks (x = 17..67, z = 6..37, y = 8..9)
  for (let z = 6; z <= 37; z += 4) {
    const ze = Math.min(37, z + 2);
    boxSafe(g, 17, 8, z, 67, 9, ze, P.larchXY, 'timber');
  }
  // Front & side curved basket rails (y = 16..18)
  boxSafe(g, 17, 16, 5, 67, 18, 7, P.larchXY, 'timber');
  boxSafe(g, 17, 16, 36, 67, 18, 38, P.larchXY, 'timber');
  boxSafe(g, 17, 10, 6, 19, 17, 37, P.larchDark, 'timber');
  // Diagonal crisscrossing hemp rope side lacing along basket walls
  for (let i = 0; i < stanchionXs.length - 1; i += 1) {
    const xa = stanchionXs[i];
    const xb = stanchionXs[i + 1];
    for (const sz of [6, 37]) {
      drawBeam6(g, [xa, 9, sz], [xb, 17, sz], 0.85, 0.85, P.rope, 'thatch');
      drawBeam6(g, [xa, 17, sz], [xb, 9, sz], 0.85, 0.85, P.ropeDark, 'thatch');
    }
  }

  // 3. Rear sweeping mushing driver handlebar & forged-iron foot brake claw
  for (const sz of [6, 37]) {
    drawBeam6(g, [65, 9, sz], [72, 22, sz], 1.4, 1.3, P.larchXY, 'timber');
    drawBeam6(g, [72, 22, sz], [79, 32, sz], 1.35, 1.25, P.larchXY, 'timber');
    // Iron gusset bracket clamping handle strut to rear runner
    drawBeam6(g, [70, 2, sz], [72, 22, sz], 1.05, 1.05, P.iron, 'iron');
  }
  // Fur-wrapped steering crossbar grip (x = 78..81, y = 31..33, z = 5..38)
  boxSafe(g, 78, 31, 5, 81, 33, 38, P.larchDark, 'timber');
  boxSafe(g, 77, 31, 13, 81, 34, 30, P.bearFur, 'fur');
  boxSafe(g, 78, 31, 5, 81, 33, 8, P.iron, 'iron');
  boxSafe(g, 78, 31, 35, 81, 33, 38, P.iron, 'iron');
  // Forged steel snow-brake claw lever behind basket
  boxSafe(g, 70, 6, 17, 78, 8, 26, P.ironDark, 'iron');
  boxSafe(g, 76, 1, 18, 79, 6, 20, P.steel, 'forged_metal');
  boxSafe(g, 76, 1, 23, 79, 6, 25, P.steel, 'forged_metal');

  // 4. Fur-wrapped supply crates & waxed frost-canvas ration pack (y = 10..29)
  // Main heavy bolted pine/larch expedition crate
  boxSafe(g, 21, 10, 9, 55, 24, 34, P.cratePine, 'timber');
  // Iron corner straps & Ironthorn crest plate
  for (const sx of [21, 53]) {
    boxSafe(g, sx, 10, 9, sx + 2, 24, 11, P.iron, 'iron');
    boxSafe(g, sx, 10, 32, sx + 2, 24, 34, P.iron, 'iron');
  }
  boxSafe(g, 21, 10, 9, 55, 12, 34, P.ironDark, 'iron');
  // Small endgrain shipping tag plank & iron rivet bar visible on -Z side
  boxSafe(g, 32, 16, 8, 44, 21, 9, P.endgrain, 'endgrain');
  boxSafe(g, 36, 17, 8, 40, 20, 8, P.brass, 'brass');

  // Layered silver-wolf & russet-bear fur pelts draped richly across crate crown & flanks (smooth natural waves!)
  const sampleWolfPelt = (x, y, z) => {
    const w = Math.sin(x * 0.28 + z * 0.16) * 0.65 + Math.cos(x * 0.52 - y * 0.35) * 0.4;
    if (w > 0.38) return P.wolfFurLight(x, y, z);
    if (w > -0.22) return P.wolfFurMid(x, y, z);
    return P.wolfFur(x, y, z);
  };
  for (let x = 20; x <= 56; x += 1) {
    const wave = Math.sin(x * 0.25) * 1.4;
    const dropL = Math.round(18 + wave);
    const dropR = Math.round(17 - wave);
    for (let z = 8; z <= 35; z += 1) {
      const zt = Math.abs(z - 21.5) / 13.5;
      const crownH = 26 + Math.round((1 - zt * zt) * 3.0 + Math.cos(x * 0.35 + z * 0.2) * 0.8);
      if (z <= 9) {
        boxSafe(g, x, dropL, z, x, 25, z, sampleWolfPelt, 'fur');
      } else if (z >= 34) {
        boxSafe(g, x, dropR, z, x, 25, z, sampleWolfPelt, 'fur');
      } else {
        const isBearSpine = z >= 15 && z <= 28;
        const peltFn = isBearSpine
          ? (ax, ay, az) => (Math.sin(ax * 0.3 + az * 0.25) > 0.3 ? P.bearFurLight(ax, ay, az) : P.bearFur(ax, ay, az))
          : sampleWolfPelt;
        boxSafe(g, x, 24, z, x, crownH, z, peltFn, 'fur');
        // Frost snow nestled along fur creases
        if (crownH <= 26 && Math.sin(x * 0.36 + z * 0.42) > 0.42) {
          setSafe(g, x, crownH + 1, z, P.snow, 'snow');
        }
      }
    }
  }
  // Thick hemp rope & buckled leather cinch straps securing fur-wrapped crate down to basket rails
  for (const cxRope of [28, 46]) {
    drawBeam6(g, [cxRope, 17, 6], [cxRope, 29, 13], 1.0, 1.0, P.rope, 'thatch');
    drawBeam6(g, [cxRope, 29, 13], [cxRope, 29, 30], 1.0, 1.0, P.rope, 'thatch');
    drawBeam6(g, [cxRope, 29, 30], [cxRope, 17, 37], 1.0, 1.0, P.rope, 'thatch');
    boxSafe(g, cxRope - 1, 29, 20, cxRope + 1, 30, 23, P.brassBright, 'brass');
  }

  // Secondary frost-blue waxed canvas ration bundle tucked rear of basket (x = 56..66, y = 10..21)
  boxSafe(g, 56, 10, 9, 66, 20, 34, P.waxCanvas, 'fabric');
  boxSafe(g, 57, 21, 10, 65, 22, 33, P.snow, 'snow');
  boxSafe(g, 59, 10, 8, 61, 22, 35, P.rope, 'thatch');
  boxSafe(g, 63, 10, 8, 65, 22, 35, P.rope, 'thatch');

  // Coiled spare climbing rope strapped on -Z outer rail (z = 2..5)
  for (let s = 0; s < 24; s += 1) {
    const ang = (s / 24) * Math.PI * 2;
    const rx = 38 + Math.cos(ang) * 4.2;
    const ry = 17 + Math.sin(ang) * 4.2;
    boxSafe(g, Math.round(rx) - 1, Math.round(ry) - 1, 2, Math.round(rx) + 1, Math.round(ry) + 1, 4, P.rope, 'thatch');
  }
  // Leather tie strap holding rope coil onto rail
  boxSafe(g, 37, 20, 2, 39, 22, 6, P.leatherDark, 'fur');

  // 5. Pair of iconic wooden snowshoes strapped diagonally onto +Z outer flank (crisp hollow teardrop silhouette!)
  const drawSnowshoe = (cx, cy, zFace, tilt) => {
    const samples = 28;
    let prev = null;
    for (let i = 0; i <= samples; i += 1) {
      const ang = (i / samples) * Math.PI * 2;
      const lx = Math.cos(ang) * 9.0;
      const taper = lx > 0 ? 1.0 - (lx / 11.0) * 0.54 : 1.0;
      const ly = Math.sin(ang) * 5.4 * taper;
      const rx = cx + lx * Math.cos(tilt) - ly * Math.sin(tilt);
      const ry = cy + lx * Math.sin(tilt) + ly * Math.cos(tilt);
      const cur = [Math.round(rx), Math.round(ry), zFace];
      if (prev) {
        drawBeam6(g, prev, cur, 0.88, 0.88, P.endgrain, 'endgrain');
      }
      prev = cur;
    }
    // Thin central boot-binding bridge + toe & heel lace bars (keeps hollow teardrop windows crisp & 6-connected!)
    for (const off of [-4, 0, 4]) {
      const span = off === 0 ? 5.2 : 4.2;
      const pA = [cx + off * Math.cos(tilt) - span * Math.sin(tilt), cy + off * Math.sin(tilt) + span * Math.cos(tilt), zFace];
      const pB = [cx + off * Math.cos(tilt) + span * Math.sin(tilt), cy + off * Math.sin(tilt) - span * Math.cos(tilt), zFace];
      drawBeam6(g, pA, pB, off === 0 ? 0.85 : 0.62, off === 0 ? 0.85 : 0.62, off === 0 ? P.leatherTan : P.rope, off === 0 ? 'fur' : 'thatch');
    }
    // Slim central boot binding strap
    boxSafe(g, cx - 1, cy - 1, zFace, cx + 1, cy + 1, zFace + 1, P.leatherDark, 'fur');
  };
  drawSnowshoe(34, 21, 39, 0.25);
  drawSnowshoe(46, 20, 42, -0.18);
  // Leather mount straps bridging snowshoes straight back into fur-crate side rail (zero floating!)
  boxSafe(g, 32, 18, 35, 35, 22, 39, P.leatherDark, 'fur');
  boxSafe(g, 44, 17, 35, 47, 21, 42, P.leatherDark, 'fur');
  // Outer brass buckle rivet on front snowshoe reaches exact z = 43 (44 vox = 1.32m!)
  boxSafe(g, 45, 19, 43, 47, 21, 43, P.brassBright, 'brass');
  // Mirror leather-and-brass rope clip anchored solidly from side rail (z=6) out to exact z = 0!
  boxSafe(g, 37, 19, 1, 39, 22, 6, P.leatherDark, 'fur');
  boxSafe(g, 37, 19, 0, 39, 22, 1, P.brass, 'brass');

  // 6. Forged iron mountaineer's ice-axe strapped diagonally atop fur crate (sleek sharp pick & adze!)
  drawBeam6(g, [39, 28, 24], [61, 39, 19], 1.1, 1.0, P.larchDark, 'timber');
  // Leather grip wrap closer to tail & forged-steel lower spike ferrule
  boxSafe(g, 55, 35, 19, 59, 38, 22, P.leatherTan, 'fur');
  drawBeam6(g, [61, 39, 19], [65, 41, 18], 0.9, 0.55, P.steelBright, 'forged_metal');
  // Forged head: darker iron socket, curved sharp steel pick & broad adze blade
  boxSafe(g, 38, 28, 22, 41, 31, 26, P.ironDark, 'iron');
  drawBeam6(g, [39, 30, 24], [33, 28, 15], 1.0, 0.5, P.steelBright, 'forged_metal');
  drawBeam6(g, [39, 30, 24], [43, 33, 31], 1.1, 0.8, P.iron, 'iron');
  drawBeam6(g, [42, 33, 29], [44, 33, 32], 0.8, 0.65, P.steelBright, 'forged_metal');
  // Support leather strap securing ice-axe firmly into fur crate top
  boxSafe(g, 44, 26, 21, 47, 31, 24, P.leatherDark, 'fur');

  // 7. Hanging blue-flame brass storm-lantern (emissive_rune) on bold front-right gooseneck mast
  // Mast bolted directly into front-right stanchion (x = 18..20, z = 35..38) rising to y = 43 (exact 1.32m!)
  boxSafe(g, 17, 16, 35, 20, 22, 38, P.iron, 'iron');
  drawBeam6(g, [18, 21, 36], [17, 42, 36], 1.25, 1.15, P.ironDark, 'iron');
  drawBeam6(g, [17, 42, 36], [9, 42, 35], 1.2, 1.1, P.iron, 'iron');
  // Brass finial crown reaching exact y = 43 (44 vox = 1.32m!)
  boxSafe(g, 16, 42, 35, 18, 43, 37, P.brassBright, 'brass');
  drawLanternCage(g, 9, 41, 35, {
    half: 3,
    bodyH: 6,
    chainLen: 4,
    capH: 2,
    frameFn: P.brass,
    frameMat: 'brass',
    trimFn: P.brassBright,
    trimMat: 'brass',
    glassFn: P.blueGlass,
    glowFn: P.blueGlow,
  });

  return finishTrd(id, g, ctx, { polityId: 'marches_ironthorn' });
}

export const TRADE_CARTS_B_BUILDERS = Object.freeze({
  trd_steppe_nomad_yurt_pack_sledge: buildSteppeNomadYurtPackSledge,
  trd_alpine_ironthorn_supply_dog_sled: buildAlpineIronthornSupplyDogSled,
});
