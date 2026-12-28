/**
 * @file src/content/packs/props_wilds/regional_hunting_blinds_and_ranger_caches/cachesB.js
 * Wilderness exploration micro-POIs 4-5 of
 * `pack_regional_hunting_blinds_and_ranger_caches` (vs = 0.035m):
 *   4. rng_mistfen_reed_skiff_landing_stash   (mistfen_willow_mire, rivervale_confederacy)
 *   5. rng_cinder_obsidian_scout_signal_cache (volcanic_ashfall, cinder_abyss)
 *
 * Pure JS, zero `three` imports, zero `matte_voxel`, zero static fluids,
 * strictly 6-connected pilings/hoops/traps/poles, grounded at y === 0.
 */

import {
  boxSafe,
  drawBarrelY,
  drawBeam6,
  drawBoulder,
  drawCap,
  drawCylinderY,
  drawEllipsoid,
  drawFernTuft,
  drawGroundMound,
  drawRangerLantern,
  drawRopeCoil,
  finishRangerCache,
  hash2,
  hash3,
  lerp,
  makeCappedPaint,
  makeRangerGrid,
  makeWeavePainter,
  setSafe,
} from './rangerHelpers.js';
import { RANGER_VS } from './cachesA.js';

/**
 * Draw a hollow woven wicker eel-trap lying horizontally along X (open flared funnel mouth).
 */
function drawWickerEelTrap(g, cx, cy, cz, halfLen, rMax, P) {
  for (let dx = -halfLen; dx <= halfLen; dx += 1) {
    const t = (dx + halfLen) / (halfLen * 2);
    const r = rMax * (0.58 + Math.sin(t * Math.PI) * 0.44);
    const isHoop = dx === -halfLen + 1 || dx === halfLen - 1 || dx === 0 || Math.abs(dx) === Math.floor(halfLen * 0.52);
    const segs = 32;
    for (let i = 0; i < segs; i += 1) {
      const a = (i / segs) * Math.PI * 2;
      const py = cy + Math.sin(a) * r;
      const pz = cz + Math.cos(a) * r;
      const weaveDark = ((dx + i) % 3) === 0;
      const col = isHoop ? P.wickerDark : weaveDark ? P.wickerMid : P.wickerGold;
      boxSafe(g, cx + dx, py, pz, cx + dx, py + (isHoop ? 1 : 0), pz + (isHoop ? 1 : 0), col, 'thatch');
      if (isHoop) {
        const aNext = ((i + 1) / segs) * Math.PI * 2;
        drawBeam6(
          g,
          [cx + dx, py, pz],
          [cx + dx, cy + Math.sin(aNext) * r, cz + Math.cos(aNext) * r],
          0.45,
          0.45,
          P.wickerDark,
          'thatch',
        );
      }
    }
    // Solid 6-connected inward funnel rim attached cleanly onto the mouth hoop (dx = halfLen - 1)
    if (dx === halfLen - 1) {
      for (let i = 0; i < 16; i += 1) {
        const a = (i / 16) * Math.PI * 2;
        drawBeam6(
          g,
          [cx + dx, cy + Math.sin(a) * r, cz + Math.cos(a) * r],
          [cx + dx - 1, cy + Math.sin(a) * (r * 0.65), cz + Math.cos(a) * (r * 0.65)],
          0.45,
          0.45,
          P.wickerDark,
          'thatch',
        );
      }
    }
  }
}

// ============================================================================
// 4. rng_mistfen_reed_skiff_landing_stash
//    Mossy cypress-plank marsh ranger landing crib (strictly dry!) with low
//    reed-thatch lean-to canopy, stacked woven wicker eel-traps, waxed supply
//    keg, hanging herbal ward charm, leather satchel, and luminous green
//    bog-fire beacon jar.
// ============================================================================
export function buildMistfenReedSkiffLandingStash(ctx = {}) {
  const id = 'rng_mistfen_reed_skiff_landing_stash';
  const mats = ['timber', 'soil', 'foliage', 'thatch', 'fur', 'iron', 'brass', 'emissive_rune'];
  const g = makeRangerGrid(84, 84, 76, RANGER_VS, mats);
  const cx = 42;
  const cz = 37;

  const P = {
    cypressXZ: makeCappedPaint('timber', 0x625a46, { plane: 'xz', plankW: 3, plankLen: 14, variance: 0.08 }),
    cypressXY: makeCappedPaint('timber', 0x524838, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.08 }),
    cypressDark: makeCappedPaint('timber', 0x3b3328, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.09 }),
    waxedLid: makeCappedPaint('timber', 0x8f6c36, { plane: 'xz', plankW: 2, plankLen: 10, variance: 0.07 }),
    peatSoil: makeCappedPaint('plaster', 0x42362a, { plane: 'xz', variance: 0.1 }),
    peatDark: makeCappedPaint('plaster', 0x2f261e, { plane: 'xz', variance: 0.09 }),
    mossDeep: (x, y, z) => (hash3(x, y, z, 17) > 0.5 ? 0x375f39 : 0x294a2b),
    mossLush: (x, y, z) => (hash2(x, z, 53) > 0.48 ? 0x5a8c4c : 0x44723e),
    reedStalk: (x, y, z) => (y > 20 ? 0x6c904c : 0x466b38),
    herbSage: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x769a68 : 0x587a4e,
    wickerGold: makeCappedPaint('thatch', 0xc09b52, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.08 }),
    wickerMid: makeCappedPaint('thatch', 0x9c7838, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.09 }),
    wickerDark: makeCappedPaint('thatch', 0x6f5226, { plane: 'xy', courseH: 2, blockW: 3, variance: 0.08 }),
    thatchRoof: makeCappedPaint('thatch', 0xa28c54, { plane: 'xz', courseH: 3, blockW: 5, variance: 0.1 }),
    ropeTan: makeCappedPaint('thatch', 0xc2a870, { plane: 'xy', courseH: 2, blockW: 3, variance: 0.08 }),
    satchelLeather: makeCappedPaint('fur', 0x6e4226, { variance: 0.08 }),
    satchelTrim: makeCappedPaint('fur', 0x472816, { variance: 0.08 }),
    cattailHead: makeCappedPaint('fur', 0x54341e, { variance: 0.08 }),
    iron: makeCappedPaint('metal', 0x373c44, { variance: 0.07 }),
    brass: makeCappedPaint('metal', 0xc8a03c, { variance: 0.06 }),
    brassBright: makeCappedPaint('metal', 0xdfc062, { variance: 0.05 }),
    bogGlow: (x, y, z) => {
      const h = (x * 5 + y * 9 + z * 7) % 4;
      if (h === 0) return 0xc2f078;
      if (h <= 2) return 0x62e056;
      return 0x2cb048;
    },
  };

  // 1. Dry peat marshbank hummock & mossy root cushion (y = 0..5, zero static fluids)
  drawGroundMound(g, cx, cz + 1, 36, 31, 4, P.peatDark, 'soil', P.peatSoil, 'soil', {
    seed: 71,
    edgeWaveAmp: 0.12,
    topMask: (x, z, norm) => norm < 0.72,
  });
  // Lush moss rim patches along bank edges
  drawGroundMound(g, cx - 19, cz - 14, 15, 13, 3, P.peatSoil, 'soil', P.mossLush, 'foliage', { seed: 29 });
  drawGroundMound(g, cx + 22, cz - 10, 14, 13, 3, P.peatSoil, 'soil', P.mossDeep, 'foliage', { seed: 41 });
  drawFernTuft(g, cx - 26, 2, cz - 10, P.mossDeep, P.mossLush, 6, 8.5, 8.5, 19);
  drawFernTuft(g, cx + 24, 2, cz + 15, P.mossDeep, P.mossLush, 5, 7.5, 7.0, 31);

  // Tall fanning marsh cattail reeds behind left bank & right mooring side
  for (const [rx, rz, h] of [
    [cx - 28, cz - 17, 34], [cx - 23, cz - 20, 42], [cx - 18, cz - 21, 30],
    [cx + 27, cz - 16, 36], [cx + 30, cz - 9, 29], [cx + 26, cz - 19, 27],
  ]) {
    const leanX = Math.round((hash2(rx, rz, 11) - 0.5) * 6);
    const leanZ = Math.round((hash2(rz, rx, 23) - 0.5) * 4);
    drawBeam6(g, [rx, 1, rz], [rx + leanX, h, rz + leanZ], 0.9, 0.75, P.reedStalk, 'foliage');
    // Plump dark velvety cattail seed head near stalk crest
    boxSafe(g, rx + leanX - 1, h - 8, rz + leanZ - 1, rx + leanX + 1, h - 2, rz + leanZ + 1, P.cattailHead, 'fur');
  }

  // 2. Raised mossy cypress-plank landing crib platform (y = 8..11) on corner log pilings
  const dkX0 = cx - 20;
  const dkX1 = cx + 18;
  const dkZ0 = cz - 12;
  const dkZ1 = cz + 16;
  const dkY = 10;

  // Stout cypress pilings & notched front mooring bollards
  for (const [px, pz, topH] of [
    [dkX0, dkZ0, 46], [dkX1, dkZ0, 42], [dkX0, dkZ1, 20], [dkX1, dkZ1, 24],
    [cx - 1, dkZ0, 44], [cx - 1, dkZ1, dkY + 1],
  ]) {
    drawCylinderY(g, px, 0, topH, pz, 2.5, P.cypressDark, 'timber');
    drawCap(g, px, topH, pz, 2.3, P.cypressXY, 'timber');
  }
  // Sub-deck stringers and weathered plank surface with mossy seam strips
  boxSafe(g, dkX0 - 2, dkY - 2, dkZ0 - 2, dkX1 + 2, dkY - 1, dkZ1 + 2, P.cypressDark, 'timber');
  for (let z = dkZ0 - 2; z <= dkZ1 + 2; z += 1) {
    const seam = (z % 4 === 0);
    for (let x = dkX0 - 2; x <= dkX1 + 2; x += 1) {
      const mossy = seam && hash2(x, z, 67) > 0.58;
      boxSafe(g, x, dkY, z, x, dkY + 1, z, mossy ? P.mossLush : (seam ? P.cypressDark : P.cypressXZ), mossy ? 'foliage' : 'timber');
    }
  }
  // Stepped front cypress entry step plank descending to grounded peat bank
  boxSafe(g, cx - 10, 4, dkZ1 + 3, cx + 8, 7, dkZ1 + 8, P.cypressXY, 'timber');
  boxSafe(g, cx - 10, 1, dkZ1 + 7, cx + 8, 4, dkZ1 + 11, P.cypressDark, 'timber');

  // Coiled dry mooring line wrapped tightly around front-right mooring bollard
  drawRopeCoil(g, dkX1, dkY + 2, dkZ1, 4.1, 3, P.ropeTan, 'thatch');

  // 3. Low woven reed-thatch lean-to shelter over rear half of landing crib
  const rfTopY = 50;
  // Horizontal eaves purlins connecting rear and mid posts
  boxSafe(g, dkX0 - 2, 44, dkZ0 - 1, dkX1 + 2, 47, dkZ0 + 1, P.cypressDark, 'timber');
  drawBeam6(g, [dkX0, 46, dkZ0], [dkX0, 30, cz + 6], 1.7, 1.5, P.cypressDark, 'timber');
  drawBeam6(g, [dkX1, 42, dkZ0], [dkX1, 26, cz + 6], 1.7, 1.5, P.cypressDark, 'timber');
  // Front lean-to knee braces anchoring straight to front-mid posts
  drawBeam6(g, [dkX0, dkY + 1, cz + 5], [dkX0, 31, cz + 5], 1.8, 1.6, P.cypressDark, 'timber');
  drawBeam6(g, [dkX1, dkY + 1, cz + 5], [dkX1, 27, cz + 5], 1.8, 1.6, P.cypressDark, 'timber');
  boxSafe(g, dkX0 - 2, 29, cz + 4, dkX1 + 2, 32, cz + 6, P.cypressDark, 'timber');

  // Sloping woven river-reed thatch roof pad (thick stepped shaggy eaves + moss tufts!)
  for (let x = dkX0 - 6; x <= dkX1 + 6; x += 1) {
    for (let z = dkZ0 - 6; z <= cz + 10; z += 1) {
      const tz = (z - (dkZ0 - 6)) / (cz + 10 - (dkZ0 - 6));
      const baseY = Math.round(lerp(rfTopY, 31, tz));
      const wave = hash2(x, z, 83) > 0.55 ? 2 : 1;
      boxSafe(g, x, baseY - 2, z, x, baseY - 1, z, P.cypressDark, 'timber');
      const isMoss = hash2(Math.floor(x / 3), Math.floor(z / 3), 107) > 0.72 && tz > 0.2;
      boxSafe(g, x, baseY, z, x, baseY + wave, z, isMoss ? P.mossLush : P.thatchRoof, isMoss ? 'foliage' : 'thatch');
    }
  }

  // Rear slat privacy bulkhead with cross-battens, dried reed bundles & leaning cypress skiff paddle!
  for (let x = dkX0 + 2; x <= dkX1 - 2; x += 3) {
    boxSafe(g, x, dkY + 2, dkZ0, x + 1, 44, dkZ0 + 1, P.cypressXY, 'timber');
  }
  for (const by of [dkY + 8, dkY + 24]) {
    boxSafe(g, dkX0 + 1, by, dkZ0 - 2, dkX1 - 1, by + 2, dkZ0, P.cypressDark, 'timber');
    for (const nx of [dkX0 + 4, cx, dkX1 - 4]) {
      setSafe(g, nx, by + 1, dkZ0 - 2, P.brass, 'brass');
    }
  }
  // Leaning carved cypress skiff oar/paddle resting against the rear wall
  drawBeam6(g, [cx - 11, 2, dkZ0 - 6], [cx - 5, 42, dkZ0 - 2], 1.1, 0.95, P.waxedLid, 'timber');
  boxSafe(g, cx - 13, 2, dkZ0 - 7, cx - 8, 12, dkZ0 - 5, P.waxedLid, 'timber');
  // Tied dried golden marsh-reed sheaf stacked against rear-right wall
  drawBeam6(g, [cx + 8, 3, dkZ0 - 4], [cx + 10, 32, dkZ0 - 2], 2.6, 2.2, P.wickerMid, 'thatch');
  boxSafe(g, cx + 6, 14, dkZ0 - 6, cx + 12, 16, dkZ0 - 1, P.ropeTan, 'thatch');

  // 4. Stacked woven wicker eel-traps resting prominently on deck-left
  drawWickerEelTrap(g, cx - 11, dkY + 8, cz + 6, 9, 5.6, P);
  drawWickerEelTrap(g, cx - 9, dkY + 18, cz + 4, 8, 4.9, P);
  // Small ground chocks keeping lower eel-trap fully 6-connected onto the deck
  boxSafe(g, cx - 17, dkY + 2, cz + 3, cx - 15, dkY + 4, cz + 9, P.cypressDark, 'timber');
  boxSafe(g, cx - 7, dkY + 2, cz + 3, cx - 5, dkY + 4, cz + 9, P.cypressDark, 'timber');

  // 5. Waxed coopered supply keg & stitched leather ranger satchel (deck-right, clear separation!)
  const kegX = cx + 10;
  const kegZ = cz - 2;
  drawBarrelY(g, kegX, dkY + 2, kegZ, 16, 6.2, {
    staveCol: P.cypressXY,
    staveDark: P.cypressDark,
    hoopCol: P.iron,
    lidCol: P.waxedLid,
  });
  // Leather messenger satchel resting firmly on deck center-right clear of keg face
  const satX0 = cx + 1;
  const satZ0 = cz + 7;
  boxSafe(g, satX0, dkY + 2, satZ0, satX0 + 8, dkY + 9, satZ0 + 5, P.satchelLeather, 'fur');
  boxSafe(g, satX0, dkY + 6, satZ0 + 5, satX0 + 8, dkY + 10, satZ0 + 6, P.satchelTrim, 'fur');
  boxSafe(g, satX0 + 3, dkY + 5, satZ0 + 6, satX0 + 5, dkY + 7, satZ0 + 7, P.brassBright, 'brass');
  // Arched carrying strap resting onto deck
  drawBeam6(g, [satX0 + 1, dkY + 9, satZ0 + 2], [satX0 + 7, dkY + 9, satZ0 + 2], 0.85, 0.85, P.satchelTrim, 'fur', { bendY: 3.0 });

  // 6. Hanging herbal ward charm suspended clearly in the right-center open bay
  const wcX = cx + 5;
  const wcZ = cz + 6;
  boxSafe(g, wcX - 1, 24, wcZ, wcX, 30, wcZ + 1, P.ropeTan, 'thatch');
  // Braided circular charm hoop (2 vox thick!)
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2;
    const wx = wcX + Math.cos(a) * 3.5;
    const wy = 21 + Math.sin(a) * 3.5;
    boxSafe(g, wx, wy, wcZ, wx + 1, wy + 1, wcZ + 1, P.wickerGold, 'thatch');
  }
  // Dried sage herb tuft & brass ward bell hanging at bottom of charm hoop
  boxSafe(g, wcX - 2, 16, wcZ, wcX + 2, 20, wcZ + 1, P.herbSage, 'foliage');
  boxSafe(g, wcX - 1, 14, wcZ, wcX + 1, 16, wcZ + 1, P.brass, 'brass');

  // 7. Tall hooked cypress lantern-post & luminous green bog-fire beacon jar
  const postX = dkX1 + 6;
  const postZ = cz + 6;
  drawBoulder(g, postX, 0, postZ, 4.4, 3.8, 4.4, P.peatSoil, P.peatDark, 'soil', 19);
  drawBeam6(g, [postX, 1, postZ], [postX, 74, postZ], 2.1, 1.65, P.cypressDark, 'timber');
  // Hooked projecting arm reaching over marsh landing corner
  drawBeam6(g, [postX, 68, postZ], [postX - 11, 70, postZ], 1.45, 1.3, P.cypressXY, 'timber');
  drawBeam6(g, [postX, 58, postZ], [postX - 8, 69, postZ], 1.05, 1.0, P.cypressDark, 'timber');
  // Tall wide-shouldered luminous green bog-fire beacon jar
  drawRangerLantern(g, postX - 10, 56, postZ, {
    frameCol: P.brass,
    frameMat: 'brass',
    hoodCol: P.iron,
    hoodMat: 'iron',
    glowCol: P.bogGlow,
    coreHalfW: 2,
    coreH: 6,
    shuttered: false,
    hangTopY: 70,
  });

  return finishRangerCache(id, g, ctx);
}

// ============================================================================
// 5. rng_cinder_obsidian_scout_signal_cache
//    Basalt wind-break stone cairn wall & obsidian shards sheltering an
//    iron-riveted ash-proof ranger supply strongbox, coiled grappling iron,
//    battered crimson-and-black scout banner pole, and blazing ember-ward
//    lantern brazier.
// ============================================================================
export function buildCinderObsidianScoutSignalCache(ctx = {}) {
  const id = 'rng_cinder_obsidian_scout_signal_cache';
  const mats = ['stone', 'ashlar', 'iron', 'forged_metal', 'brass', 'fabric', 'timber', 'emissive_rune'];
  const g = makeRangerGrid(80, 96, 76, RANGER_VS, mats);
  const cx = 40;
  const cz = 37;

  const P = {
    basalt: makeCappedPaint('ashlar', 0x454448, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.09 }),
    basaltTop: makeCappedPaint('ashlar', 0x5c595e, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.08 }),
    basaltDark: makeCappedPaint('ashlar', 0x2c2b30, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.09 }),
    obsidian: (x, y, z) => (hash3(x, y, z, 29) > 0.65 ? 0x3b3556 : hash3(x, y, z, 31) > 0.3 ? 0x222036 : 0x161424),
    ashDust: makeCappedPaint('plaster', 0x6b686a, { plane: 'xz', variance: 0.09 }),
    ashlarWall: makeCappedPaint('ashlar', 0x524e54, { plane: 'xy', courseH: 5, blockW: 8, variance: 0.08 }),
    ashlarCap: makeCappedPaint('ashlar', 0x6c666c, { plane: 'xz', blockW: 7, blockD: 7, variance: 0.07 }),
    ironDark: makeCappedPaint('metal', 0x282b33, { variance: 0.07 }),
    forgedSteel: makeCappedPaint('metal', 0x4f5664, { variance: 0.06 }),
    steelEdge: makeCappedPaint('metal', 0x9aa6b8, { variance: 0.05 }),
    brass: makeCappedPaint('metal', 0xcf9434, { variance: 0.06 }),
    brassBright: makeCappedPaint('metal', 0xe6b64c, { variance: 0.05 }),
    charWood: makeCappedPaint('timber', 0x44342a, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.08 }),
    bannerCrimson: makeWeavePainter(0x9e2c24, 0x7a1f1a, 5, 4),
    bannerBlack: makeWeavePainter(0x282428, 0x1c191d, 4, 4),
    bannerGold: makeWeavePainter(0xd89e32, 0xb88022, 4, 3),
    emberGlow: (x, y, z) => {
      const h = (x * 7 + y * 5 + z * 11) % 5;
      if (h === 0) return 0xf0e478;
      if (h <= 2) return 0xf09224;
      return 0xd64818;
    },
  };

  // 1. Cracked basalt ash-dusted scree platform & jagged obsidian shards
  drawGroundMound(g, cx, cz + 1, 34, 30, 3, P.basaltDark, 'stone', P.ashDust, 'stone', {
    seed: 97,
    edgeWaveAmp: 0.12,
    topMask: (x, z, norm) => norm < 0.78 && hash2(x, z, 37) > 0.35,
  });
  drawGroundMound(g, cx + 1, cz + 2, 24, 21, 3, P.basalt, 'stone', P.basaltTop, 'ashlar', { seed: 53 });

  // Dramatic angled obsidian crystal spires crowning the rear-right cairn edge
  drawBeam6(g, [cx + 21, 2, cz - 14], [cx + 27, 42, cz - 17], 4.2, 1.3, P.obsidian, 'stone');
  drawBeam6(g, [cx + 25, 2, cz - 8], [cx + 30, 29, cz - 9], 3.4, 1.15, P.obsidian, 'stone');
  drawBeam6(g, [cx + 15, 2, cz - 18], [cx + 19, 31, cz - 22], 3.0, 1.1, P.obsidian, 'stone');
  drawBeam6(g, [cx - 25, 2, cz - 15], [cx - 29, 28, cz - 17], 3.2, 1.1, P.obsidian, 'stone');

  // 2. Sweeping L-shaped dry-stacked basalt wind-break stone cairn wall (-X / -Z windward side)
  // Rear curved wall segment
  for (let x = cx - 22; x <= cx + 16; x += 1) {
    const t = (x - (cx - 22)) / 38;
    const h = Math.round(48 - Math.pow(t - 0.3, 2) * 30 - (t > 0.75 ? (t - 0.75) * 32 : 0));
    const wz = Math.round(cz - 15 + Math.pow((x - cx) / 22, 2) * 4);
    boxSafe(g, x, 2, wz - 4, x, h, wz + 2, P.ashlarWall, 'ashlar');
    // Beveled ash-dusted coping stones along wall crown
    boxSafe(g, x, h + 1, wz - 5, x, h + 3, wz + 3, P.ashlarCap, 'ashlar');
  }
  // Left wind-break return wing sheltering the strongbox side
  for (let z = cz - 14; z <= cz + 12; z += 1) {
    const tz = (z - (cz - 14)) / 26;
    const h = Math.round(lerp(46, 20, tz));
    boxSafe(g, cx - 24, 2, z, cx - 18, h, z, P.ashlarWall, 'ashlar');
    boxSafe(g, cx - 25, h + 1, z, cx - 17, h + 3, z, P.ashlarCap, 'ashlar');
  }
  // Stepped rear basalt buttress pilasters, forged iron tie-rod & rear ember vent slit
  for (const px of [cx - 14, cx + 6]) {
    boxSafe(g, px - 2, 2, cz - 21, px + 2, 24, cz - 15, P.basalt, 'stone');
    boxSafe(g, px - 2, 25, cz - 20, px + 2, 34, cz - 15, P.ashlarCap, 'ashlar');
    boxSafe(g, px - 1, 20, cz - 22, px + 1, 22, cz - 21, P.ironDark, 'iron');
  }
  boxSafe(g, cx - 7, 16, cz - 20, cx - 1, 23, cz - 18, P.ironDark, 'iron');
  boxSafe(g, cx - 5, 18, cz - 20, cx - 3, 21, cz - 19, P.emberGlow, 'emissive_rune');
  // Small obsidian scree cluster & charred firewood stacked behind left wind-break
  drawBoulder(g, cx - 27, 0, cz - 4, 4.6, 5.2, 5.0, P.basaltDark, P.basalt, 'stone', 73);
  for (let i = 0; i < 3; i += 1) {
    drawBeam6(g, [cx - 26, 3 + i * 2, cz + 2], [cx - 26, 3 + i * 2, cz + 11], 1.2, 1.2, P.charWood, 'timber');
  }
  // Recessed glowing ember rune-seal vent band built into the rear stone cairn face
  boxSafe(g, cx - 9, 22, cz - 13, cx - 1, 29, cz - 12, P.ironDark, 'iron');
  boxSafe(g, cx - 7, 24, cz - 12, cx - 3, 27, cz - 11, P.emberGlow, 'emissive_rune');
  boxSafe(g, cx - 9, 23, cz - 11, cx - 1, 23, cz - 11, P.brass, 'brass');

  // 3. Iron-riveted ash-proof ranger supply strongbox nestled inside the cairn shelter
  const bx0 = cx - 12;
  const bx1 = cx + 10;
  const bz0 = cz - 6;
  const bz1 = cz + 10;
  // Low stone plinth sill keeping strongbox elevated above ash drift
  boxSafe(g, bx0 - 2, 2, bz0 - 2, bx1 + 2, 5, bz1 + 2, P.basaltDark, 'stone');
  // Main armored strongbox hull
  boxSafe(g, bx0, 6, bz0, bx1, 20, bz1, P.ironDark, 'iron');
  // Recessed forged-steel armor panels on front & sides
  boxSafe(g, bx0 + 3, 9, bz1, bx1 - 3, 17, bz1 + 1, P.forgedSteel, 'forged_metal');
  boxSafe(g, bx0 - 1, 9, bz0 + 3, bx0, 17, bz1 - 3, P.forgedSteel, 'forged_metal');
  boxSafe(g, bx1, 9, bz0 + 3, bx1 + 1, 17, bz1 - 3, P.forgedSteel, 'forged_metal');
  // Ash-deflecting sloped pitched armored lid overhang
  boxSafe(g, bx0 - 1, 21, bz0 - 1, bx1 + 1, 23, bz1 + 1, P.forgedSteel, 'forged_metal');
  boxSafe(g, bx0, 24, bz0 + 1, bx1, 26, bz1 - 1, P.ironDark, 'iron');
  boxSafe(g, bx0 + 2, 27, bz0 + 3, bx1 - 2, 28, bz1 - 3, P.forgedSteel, 'forged_metal');
  // Raised corner steel gussets & rivet studs
  for (const [gx, gz] of [[bx0, bz0], [bx1, bz0], [bx0, bz1], [bx1, bz1]]) {
    boxSafe(g, gx - 1, 6, gz - 1, gx + 1, 23, gz + 1, P.forgedSteel, 'forged_metal');
  }
  for (let rx = bx0 + 2; rx <= bx1 - 2; rx += 4) {
    setSafe(g, rx, 22, bz1 + 2, P.steelEdge, 'forged_metal');
    setSafe(g, rx, 8, bz1 + 1, P.steelEdge, 'forged_metal');
  }
  // Dual heavy brass compression latches & recessed lock escutcheon
  for (const lx of [bx0 + 4, bx1 - 5]) {
    boxSafe(g, lx, 16, bz1 + 1, lx + 2, 22, bz1 + 2, P.brass, 'brass');
  }
  boxSafe(g, cx - 3, 13, bz1 + 1, cx + 1, 19, bz1 + 2, P.brassBright, 'brass');

  // 4. Coiled grapple line & crisp 4-prong forged steel grappling hook (angled forward-right!)
  drawRopeCoil(g, cx + 18, 4, cz + 12, 5.2, 3, P.charWood, 'timber');
  // 4-prong forged steel grappling iron resting atop coil & leaning visibly onto strongbox edge
  const gkBase = [cx + 18, 9, cz + 12];
  const gkTip = [cx + 12, 23, cz + 8];
  drawBeam6(g, gkBase, gkTip, 1.35, 1.25, P.forgedSteel, 'forged_metal');
  for (const [ox, oz] of [[-4, -2], [4, -2], [-2, 4], [2, 4]]) {
    drawBeam6(g, [gkTip[0], gkTip[1] - 1, gkTip[2]], [gkTip[0] + ox, gkTip[1] - 4, gkTip[2] + oz], 0.95, 0.78, P.steelEdge, 'forged_metal');
  }
  // Ring eye at hook base
  boxSafe(g, gkBase[0] - 2, gkBase[1] - 1, gkBase[2] - 2, gkBase[0] + 2, gkBase[1] + 1, gkBase[2] + 2, P.brass, 'brass');

  // 5. Blazing ember-ward brazier lantern mounted atop wind-break cairn shoulder
  const lanX = cx - 18;
  const lanZ = cz - 10;
  // Heavy iron plinth pedestal anchored directly onto cairn stone cap
  boxSafe(g, lanX - 4, 46, lanZ - 4, lanX + 4, 52, lanZ + 4, P.ironDark, 'iron');
  drawRangerLantern(g, lanX, 55, lanZ, {
    frameCol: P.ironDark,
    frameMat: 'iron',
    hoodCol: P.forgedSteel,
    hoodMat: 'forged_metal',
    glowCol: P.emberGlow,
    coreHalfW: 2,
    coreH: 7,
    shuttered: false,
  });
  // Sleek dark forged-iron corner brazier prongs anchored flush inside the solid lantern hood
  for (const [sx, sz] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) {
    drawBeam6(
      g,
      [lanX + sx, 62, lanZ + sz],
      [lanX + sx + Math.sign(sx), 70, lanZ + sz + Math.sign(sz)],
      0.85,
      0.68,
      P.forgedSteel,
      'forged_metal',
    );
    setSafe(g, lanX + sx + Math.sign(sx), 71, lanZ + sz + Math.sign(sz), P.steelEdge, 'forged_metal');
  }

  // 6. Battered crimson-and-black scout banner pole wedged into cairn flank (y = 0..92)
  const bpX = cx + 16;
  const bpZ = cz - 4;
  drawBoulder(g, bpX, 0, bpZ, 5.2, 6.2, 5.2, P.basalt, P.basaltDark, 'stone', 61);
  drawBeam6(g, [bpX, 1, bpZ], [bpX + 2, 91, bpZ + 1], 1.55, 1.25, P.charWood, 'timber');
  // Iron pole banding & brass spearhead finial
  for (const iy of [24, 50, 74]) {
    boxSafe(g, bpX - 1, iy, bpZ - 1, bpX + 3, iy + 2, bpZ + 3, P.ironDark, 'iron');
  }
  boxSafe(g, bpX + 1, 90, bpZ, bpX + 3, 94, bpZ + 2, P.brassBright, 'brass');
  // Crossbar arm holding tattered scout signal pennant (2 vox thick, bold crimson/black/gold!)
  boxSafe(g, bpX + 2, 84, bpZ, bpX + 18, 86, bpZ + 2, P.ironDark, 'iron');
  for (let x = bpX + 3; x <= bpX + 17; x += 1) {
    const u = (x - (bpX + 3)) / 14;
    const dropLen = 22 - (Math.abs(u - 0.5) < 0.16 ? 5 : 0) - (hash2(x, bpZ, 88) > 0.62 ? 4 : 0);
    const sway = Math.round(Math.sin(u * Math.PI * 1.4) * 1.6);
    for (let dy = 0; dy <= dropLen; dy += 1) {
      const v = dy / 22;
      const isChevron = Math.abs(Math.abs(u - 0.5) - (v - 0.35) * 0.55) < 0.08 && v > 0.25 && v < 0.72;
      const isBorder = u < 0.12 || u > 0.88;
      const col = isChevron ? P.bannerGold : isBorder ? P.bannerBlack : P.bannerCrimson;
      boxSafe(g, x, 83 - dy, bpZ + sway, x, 83 - dy, bpZ + sway + 1, col, 'fabric');
    }
  }

  return finishRangerCache(id, g, ctx);
}

export const CACHES_B_BUILDERS = Object.freeze({
  rng_mistfen_reed_skiff_landing_stash: buildMistfenReedSkiffLandingStash,
  rng_cinder_obsidian_scout_signal_cache: buildCinderObsidianScoutSignalCache,
});
