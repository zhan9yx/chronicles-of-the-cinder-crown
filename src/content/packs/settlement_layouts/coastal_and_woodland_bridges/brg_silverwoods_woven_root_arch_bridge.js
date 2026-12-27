/**
 * @file src/content/packs/settlement_layouts/coastal_and_woodland_bridges/brg_silverwoods_woven_root_arch_bridge.js
 * Silverwoods Woven Root Arch Bridge (`whispering_forest` / `silverwoods`, `concord_emerald_bough`).
 *
 * Sculpted at VS = 0.05m (8.00m L x 4.20m H x 3.40m W):
 * - Mossy woodland granite boulders & rich peat-soil stream banks grounding both bridge approaches
 *   with fern fronds, moss blankets & pale woodland toadstool caps (zero static fluids!)
 * - Graceful pale silver-birch intertwined braided-root structural arch with authentic horizontal
 *   dark lenticel striations and exposed amber-cream `endgrain` root-cut caps
 * - Cambered pale ash & birch footbridge plank deck (`1.90m` = 38 vox unobstructed width!)
 *   bound with transverse living root ribs and leaf-shaped aged brass corner clasps
 * - Open woven braided-branch balustrades laced with emerald ivy vines & pale silver-white
 *   and lavender woodland blossoms
 * - Living arched overhead birch-root portal frames & glowing emerald dew-lantern crook posts
 *   (`emissive_rune` mint-emerald globes inside brass leaf cups, `>= 2.20m` clear headroom!)
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clamp,
  drawBeam6,
  drawLine6,
  drawPolylineTapered6,
  finishBridgeHandle,
  hash2,
  hash3,
  lerpColorHex,
  shadeColorHex,
} from './bridge_helpers.js';

export const entryId = 'brg_silverwoods_woven_root_arch_bridge';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'whispering_forest';
export const ATLAS_BELT_ID = 'silverwoods';
export const POLITY_ID = 'concord_emerald_bough';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'soil',
  'foliage',
  'brass',
  'plaster',
  'glass',
  'emissive_rune',
]);

// Graceful cambered footbridge deck elevation (y=12 at outer steps up to y=26 at midspan crown)
function deckTopAtDx(dx) {
  const abs = Math.abs(dx);
  if (abs <= 58) {
    const u = abs / 58;
    return 14 + Math.round((1 - u * u) * 12); // crown y = 26, abutments y = 14
  }
  const t = clamp((79 - abs) / 21, 0, 1);
  return 2 + Math.round(t * 12);
}

// Honest unobstructed walkthrough probe across entire bridge deck:
// 38 vox wide (z in [cz-19..cz+18] = 1.90m >= 1.80m!), clear height 44 vox = 2.20m above arched deck
export const DECK_PROBE = Object.freeze({
  floorYVox: 26,
  deckTopAtDx,
  xMinOff: -60,
  xMaxOff: 59,
  zMinOff: -19,
  zMaxOff: 18,
  minClearHeightVox: 44,
});

function drawDewLantern(g, lx, yHook, lz, barkFn, brassFn, glassFn, glowFn) {
  // Curved brass leaf stem hanging cleanly down from curved birch crook
  g.box(lx - 1, yHook - 2, lz - 1, lx, yHook, lz, brassFn, 'brass');
  g.box(lx - 2, yHook - 3, lz - 2, lx + 1, yHook - 3, lz + 1, brassFn, 'brass');
  // Petal-flared lantern crown
  for (const [ox, oz] of [[-2, 0], [1, 0], [0, -2], [0, 1]]) {
    g.set(lx + ox, yHook - 4, lz + oz, brassFn(lx + ox, yHook - 4, lz + oz), 'brass');
  }
  // Teardrop luminous emerald dew globe (2x2 core for guaranteed LOD1 survival!)
  const botY = yHook - 9;
  for (let y = botY + 1; y <= yHook - 4; y += 1) {
    for (let dz = -1; dz <= 0; dz += 1) {
      for (let dx = -1; dx <= 0; dx += 1) {
        g.set(lx + dx, y, lz + dz, glowFn(lx + dx, y, lz + dz), 'emissive_rune');
      }
    }
    // Delicate translucent glass dew rim
    g.set(lx - 2, y, lz - 1, glassFn(lx - 2, y, lz - 1), 'glass');
    g.set(lx + 1, y, lz, glassFn(lx + 1, y, lz), 'glass');
  }
  // Sculpted brass calyx cup underneath
  g.box(lx - 1, botY, lz - 1, lx, botY, lz, brassFn, 'brass');
  g.set(lx, botY - 1, lz, barkFn(lx, botY - 1, lz), 'timber');
}

function buildGrid() {
  const dimX = 168;
  const dimY = 90;
  const dimZ = 76;
  const cx = 84;
  const cz = 38;

  // Exact bounds aligned to 2x2x2 LOD1 bins:
  // x: [4..163] = 160 vox = 8.00m
  // y: [0..83]  =  84 vox = 4.20m
  // z: [4..71]  =  68 vox = 3.40m
  const X_MIN = 4;
  const X_MAX = 163;
  const Z_MIN = 4;
  const Z_MAX = 71;
  const Y_MAX = 83;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Cohesive Silverwoods palette (pale silver-birch bark with dark lenticels, mossy granite, emerald ivy, soft dew-mint)
  const birchBark = (x, y, z) => {
    const base = lerpColorHex(0xc8c5b8, 0xe4e0d4, hash3(x >> 1, y >> 2, z >> 1, 311));
    // Authentic horizontal birch lenticel bark striations
    const lenticel = (y % 5 === 0) && hash2(x >> 2, y, 313) > 0.62;
    const fissure = (y % 9 === 0) && hash2(z >> 2, y, 317) > 0.72;
    if (lenticel || fissure) return shadeColorHex(0x4b473e, 0.85 + hash2(x, z, 319) * 0.25);
    return base;
  };
  const birchDarkRoot = (x, y, z) => {
    const gVal = Math.sin(x * 0.22 + y * 0.32 + z * 0.26) * 0.5 + 0.5;
    return lerpColorHex(0x7c7465, 0xbab3a3, gVal);
  };
  const deckAsh = (x, y, z) => {
    const plank = (Math.floor(x / 3) & 1) === 0 ? 0.94 : 1.05;
    const seam = (x % 3) === 0 ? 0.76 : 1.0;
    const centerGlow = Math.abs(z - (cz - 0.5)) < 8 ? 1.06 : 0.94;
    return shadeColorHex(0xa89270, plank * seam * centerGlow);
  };
  const endgrainBirch = paint('timber', 0xc9af82, { plane: 'zy', variance: 0.08 });
  const mossyGranite = (x, y, z) => {
    const strata = Math.sin(y * 0.16 + Math.sin(x * 0.09 + z * 0.08) * 1.4) * 0.5 + 0.5;
    const base = lerpColorHex(0x4d5452, 0x7b847e, strata * 0.7 + hash3(x >> 1, y >> 1, z >> 1, 329) * 0.3);
    const lichen = y > 4 && hash2(x >> 2, z >> 2, 331) > 0.68;
    return lichen ? lerpColorHex(base, 0x8ea668, 0.36) : base;
  };
  const stepFlagstone = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x8c9288,
    plane: 'xz',
    blockW: 7,
    blockD: 7,
    mortarHex: 0x4c544b,
    variation: 0.09,
    seed: 337,
  });
  const peatSoil = paint('plaster', 0x433325, { plane: 'xz', variance: 0.11 });
  const mossCol = (x, y, z) => {
    const v = Math.sin(x * 0.21 + z * 0.19 - y * 0.15) * 0.5 + 0.5;
    if (v > 0.68) return 0x6ba64c;
    if (v > 0.32) return 0x427532;
    return 0x2b5022;
  };
  const ivyLeaf = (x, y, z) => {
    const h = hash3(x >> 1, y >> 1, z >> 1, 349);
    if (h > 0.86) return 0xe8edf2; // crisp silver-white woodland blossom
    if (h > 0.76) return 0xc3a8e6; // delicate lavender petal accent
    if (h > 0.4) return 0x4d8c3e;
    return 0x2d6128;
  };
  const paleToadstool = paint('plaster', 0xdcd3c4, { plane: 'xz', variance: 0.08 });
  const elvenBrass = paint('metal', 0xc8a962, { variance: 0.08 });
  const dewGlass = (x, y, z) => ((x + y + z) & 1) === 0 ? 0x9ef7df : 0x52c4a8;
  const emeraldGlow = (x, y, z) => {
    const p = Math.sin(y * 0.5 + x * 0.3 + z * 0.3) * 0.5 + 0.5;
    if (p > 0.68) return 0xc8fff0;
    if (p > 0.3) return 0x4ff5be;
    return 0x1eb888;
  };

  // ---------------------------------------------------------------------------
  // 1. Mossy Woodland Granite Boulder Banks & Stepping-Stone Approaches
  // ---------------------------------------------------------------------------
  for (const sx of [-1, 1]) {
    const bankX = cx + sx * 64;
    // Broad grounded peat-soil woodland mound holding the boulder abutments
    for (let x = sx < 0 ? X_MIN : cx + 48; x <= (sx < 0 ? cx - 48 : X_MAX); x += 1) {
      const distOut = Math.abs(x - bankX);
      for (let z = Z_MIN; z <= Z_MAX; z += 1) {
        const dz = Math.abs(z - (cz - 0.5));
        const nd = Math.hypot(distOut / 18, dz / 34);
        if (nd > 1.0 && Math.abs(x - cx) < 77) continue;
        const maxH = Math.round(clamp((1 - nd * nd) * 14, 1, 13));
        for (let y = 0; y <= maxH; y += 1) {
          const isPath = dz <= 19;
          const deckH = deckTopAtDx(x - cx);
          if (y > deckH) continue;
          if (isPath && y === deckH) {
            g.set(x, y, z, stepFlagstone(x, y, z), 'ashlar');
          } else if (y === maxH && !isPath && hash2(x >> 1, z >> 1, 353) > 0.32) {
            g.set(x, y, z, mossCol(x, y, z), 'foliage');
          } else if (y >= 2 && dz > 17) {
            g.set(x, y, z, mossyGranite(x, y, z), 'stone');
          } else {
            g.set(x, y, z, peatSoil(x, y, z), 'soil');
          }
        }
      }
    }

    // Hero mossy boulders flanking outer shoulders of each bank, grounding cleanly out to Z_MIN / Z_MAX!
    for (const sz of [-1, 1]) {
      g.ellipsoid(cx + sx * 55, 8, cz + sz * 26, 10, 9.5, 7.5, mossyGranite, 'stone');
      g.ellipsoid(cx + sx * 55, 16.5, cz + sz * 26, 8.2, 2.2, 6.2, mossCol, 'foliage');
      g.ellipsoid(cx + sx * 68, 6, cz + sz * 27, 8, 6.5, 6.5, mossyGranite, 'stone');
      g.ellipsoid(cx + sx * 68, 12, cz + sz * 27, 6.2, 1.8, 4.8, mossCol, 'foliage');
      // Grounded natural mossy bank outcrop locking exact Z_MIN/Z_MAX inside abutment shoulders!
      const zExt = sz > 0 ? Z_MAX - 2 : Z_MIN;
      g.box(cx + sx * 55 - 4, 0, zExt, cx + sx * 55 + 4, 2, zExt + 2, mossyGranite, 'stone');
      g.box(cx + sx * 55 - 3, 2, zExt + (sz > 0 ? 0 : 1), cx + sx * 55 + 3, 3, zExt + (sz > 0 ? 1 : 2), mossCol, 'foliage');

      // Forest fern frond clusters & delicate pale toadstools hugging boulder bases
      const fx = cx + sx * 72;
      const fz = cz + sz * 23;
      for (let k = 0; k < 5; k += 1) {
        const ang = (k / 5) * Math.PI * 2 + sx * 0.4;
        drawLine6(g, fx, 2, fz, fx + Math.cos(ang) * 4.5, 6, fz + Math.sin(ang) * 4.5, mossCol, 'foliage', 1.0);
      }
      // Small ivory woodland toadstool cap & stem cluster
      g.box(fx - 2, 2, fz - sz * 2, fx - 2, 4, fz - sz * 2, paleToadstool, 'plaster');
      g.ellipsoid(fx - 2, 5, fz - sz * 2, 2.2, 1.1, 2.2, paleToadstool, 'plaster');
    }

    // Solid stone stepping-stone path ramp rising gracefully onto the birch arch deck (touches X_MIN/X_MAX!)
    for (let absDx = 58; absDx <= 79; absDx += 1) {
      const rx = cx + sx * absDx;
      const topH = deckTopAtDx(absDx);
      for (let z = cz - 19; z <= cz + 18; z += 1) {
        for (let y = 0; y <= topH; y += 1) {
          g.set(rx, y, z, y === topH ? stepFlagstone(rx, y, z) : mossyGranite(rx, y, z), y === topH ? 'ashlar' : 'stone');
        }
      }
    }
    const ex0 = sx < 0 ? X_MIN : X_MAX - 1;
    g.box(ex0, 0, cz - 19, ex0 + 1, 2, cz + 18, stepFlagstone, 'ashlar');
  }

  // ---------------------------------------------------------------------------
  // 2. Intertwined Braided Pale-Birch Under-Deck Structural Root Arches
  // ---------------------------------------------------------------------------
  for (const sz of [-1, 1]) {
    const zBase = cz + sz * 21;
    // Two counter-twisting helical braided birch root strands spanning under the bridge deck!
    for (const phase of [0, Math.PI]) {
      const pts = [];
      const radii = [];
      const segs = 28;
      for (let i = 0; i <= segs; i += 1) {
        const t = i / segs;
        const dx = -60 + t * 120;
        const deckY = deckTopAtDx(dx);
        const braidZ = Math.sin(t * Math.PI * 6 + phase) * 2.1;
        const braidY = Math.cos(t * Math.PI * 6 + phase) * 1.4;
        // Arch rises cleanly underneath the deck from boulder footing (y=4) to deck belly (deckY-3)
        const baseY = 4 + (deckY - 7) * Math.pow(Math.sin(t * Math.PI), 0.72);
        pts.push([cx + dx, Math.max(2, baseY + braidY), zBase + braidZ]);
        radii.push(i < 4 || i > segs - 4 ? 2.8 : 2.15);
      }
      drawPolylineTapered6(g, pts, radii, phase === 0 ? birchBark : birchDarkRoot, 'timber');
    }

    // Thick secondary sweeping arch root cradling the outer underside down into granite boulders
    drawPolylineTapered6(
      g,
      [
        [cx - 64, 3, cz + sz * 25],
        [cx - 46, 12, cz + sz * 24],
        [cx - 22, 18, cz + sz * 22],
        [cx, 20, cz + sz * 22],
        [cx + 22, 18, cz + sz * 22],
        [cx + 46, 12, cz + sz * 24],
        [cx + 64, 3, cz + sz * 25],
      ],
      [3.1, 2.7, 2.4, 2.4, 2.4, 2.7, 3.1],
      birchBark,
      'timber'
    );

    // Cut ornamental birch root-stub endgrain medallions anchoring bank buttresses
    for (const sx of [-1, 1]) {
      const rx = cx + sx * 66;
      const rz = clamp(cz + sz * 29, Z_MIN + 2, Z_MAX - 2);
      drawLine6(g, cx + sx * 60, 7, cz + sz * 25, rx, 3, rz, birchDarkRoot, 'timber', 2.0);
      g.box(rx - 1, 2, rz - 1, rx + 1, 4, rz + 1, endgrainBirch, 'endgrain');
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Cambered Pale Ash & Birch Plank Deck (`1.90m` Clear Unobstructed Width!)
  // ---------------------------------------------------------------------------
  for (let dx = -58; dx <= 58; dx += 1) {
    const x = cx + dx;
    const topY = deckTopAtDx(dx);
    const isCrossRib = ((dx + 60) % 10) === 0;

    // Thick curved outer root edge stringers framing deck flanks (outside cz-19..cz+18)
    for (const sz of [-1, 1]) {
      const fz = sz > 0 ? cz + 21 : cz - 22;
      g.box(x, topY - 3, fz - 1, x, topY + 1, fz + 1, birchBark, 'timber');
      if (isCrossRib) {
        g.box(x - 1, topY - 2, fz + sz, x + 1, topY, fz + sz, endgrainBirch, 'endgrain');
        g.set(x, topY + 1, fz + sz, elvenBrass(x, topY + 1, fz + sz), 'brass');
      }
    }

    // Transverse woven underside rib every 10 vox tying left and right root arches solidly
    if (isCrossRib) {
      g.box(x - 1, topY - 4, cz - 22, x + 1, topY - 1, cz + 21, birchDarkRoot, 'timber');
    }

    // Solid cambered timber plank deck (2-vox thick base for guaranteed LOD1 cohesion)
    for (let z = cz - 19; z <= cz + 18; z += 1) {
      g.set(x, topY - 1, z, birchDarkRoot(x, topY - 1, z), 'timber');
      g.set(x, topY, z, deckAsh(x, topY, z), 'timber');
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Blossoming Ivy Balustrades & Braided Birch Railing Posts
  // ---------------------------------------------------------------------------
  for (const sz of [-1, 1]) {
    const railZ = sz > 0 ? cz + 22 : cz - 23;
    // Continuous sinuous braided top handrail & mid-rail spanning full arched deck
    const topRailPts = [];
    const midRailPts = [];
    const topRadii = [];
    const midRadii = [];
    for (let dx = -60; dx <= 60; dx += 8) {
      const topY = deckTopAtDx(dx);
      const weaveZ = Math.sin(dx * 0.14) * 0.5;
      topRailPts.push([cx + dx, topY + 17, railZ + weaveZ]);
      midRailPts.push([cx + dx, topY + 9, railZ - weaveZ * 0.5]);
      topRadii.push(1.45);
      midRadii.push(1.0);
    }
    drawPolylineTapered6(g, topRailPts, topRadii, birchBark, 'timber');
    drawPolylineTapered6(g, midRailPts, midRadii, birchDarkRoot, 'timber');

    // Open diagonal braided-branch lattice & trailing blossoming ivy clusters
    for (let dx = -56; dx <= 44; dx += 12) {
      const x0 = cx + dx;
      const x1 = cx + dx + 12;
      const y0 = deckTopAtDx(dx);
      const y1 = deckTopAtDx(dx + 12);
      drawLine6(g, x0, y0 + 1, railZ, x1, y1 + 16, railZ, birchDarkRoot, 'timber', 1.0);
      drawLine6(g, x1, y1 + 1, railZ, x0, y0 + 16, railZ, birchBark, 'timber', 1.0);

      // Blossoming emerald ivy festoons draping organically over railing rails (zero floating!)
      const ivyMidX = Math.round((x0 + x1) * 0.5);
      const ivyMidY = Math.round((y0 + y1) * 0.5) + 17;
      g.ellipsoid(ivyMidX, ivyMidY, railZ + sz, 4.2, 2.2, 2.4, ivyLeaf, 'foliage');
      if (Math.abs(dx) !== 8) {
        drawLine6(g, ivyMidX + 2, ivyMidY - 1, railZ + sz * 2, ivyMidX + 3, ivyMidY - 7, railZ + sz * 2, ivyLeaf, 'foliage', 0.95);
      }
    }

    // Living root handrail newel posts rising solidly from bank edge to outer steps
    for (const sx of [-1, 1]) {
      for (let absDx = 58; absDx <= 72; absDx += 14) {
        const px = cx + sx * absDx;
        const py = deckTopAtDx(absDx);
        drawPolylineTapered6(
          g,
          [
            [px, py - 2, railZ],
            [px + sx * 1, py + 11, railZ + sz * 1],
            [px, py + 22, railZ],
          ],
          [2.1, 1.8, 1.5],
          birchBark,
          'timber'
        );
        g.box(px - 1, py + 22, railZ - 1, px + 1, py + 23, railZ + 1, elvenBrass, 'brass');
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 5. Overhead Braided Living Birch Arch Portals & Dew-Lantern Posts (`Y_MAX = 83 = 4.20m!`)
  // ---------------------------------------------------------------------------
  // Twin entry living arch portals at dx = -54 and +54 (clean overhead clearance >= 2.20m!)
  for (const sx of [-1, 1]) {
    const px = cx + sx * 54;
    const baseDeck = deckTopAtDx(54);
    for (const sz of [-1, 1]) {
      const pz = sz > 0 ? cz + 23 : cz - 24;
      // Thick living birch trunk pier staying strictly outside clear corridor up to y = baseDeck + 46,
      // then curving overhead into a pointed woodland gothic crown!
      drawPolylineTapered6(
        g,
        [
          [px, 2, pz + sz * 2],
          [px, baseDeck + 16, pz + sz],
          [px, baseDeck + 46, pz],
          [px, baseDeck + 56, cz + sz * 17],
          [px, Y_MAX - 5, cz + sz * 7],
          [px, Y_MAX - 3, cz],
        ],
        [2.8, 2.5, 2.3, 2.1, 1.85, 1.75],
        birchBark,
        'timber'
      );
      // Secondary counter-twisting vine root ribbon spiraling around outer portal trunk face
      drawPolylineTapered6(
        g,
        [
          [px + sx * 2, 4, pz + sz * 3],
          [px - sx * 2, baseDeck + 20, pz + sz * 2],
          [px + sx * 2, baseDeck + 44, pz + sz],
          [px, Y_MAX - 9, cz + sz * 11],
        ],
        [1.7, 1.45, 1.35, 1.25],
        birchDarkRoot,
        'timber'
      );
      // Blossoming foliage boughs draping softly across outer arch shoulders (clear of walkway!)
      g.ellipsoid(px, baseDeck + 54, cz + sz * 19, 4.5, 3.2, 4.2, ivyLeaf, 'foliage');
      g.ellipsoid(px + sx * 2, baseDeck + 60, cz + sz * 11, 4.2, 2.8, 4.0, ivyLeaf, 'foliage');

      // Curved birch crook arm extending outward along approach with hanging emerald dew-lantern!
      const lx = px + sx * 9;
      const lz = pz;
      drawPolylineTapered6(
        g,
        [
          [px, baseDeck + 38, pz],
          [px + sx * 6, baseDeck + 42, lz],
          [lx, baseDeck + 39, lz],
        ],
        [1.7, 1.3, 1.1],
        birchDarkRoot,
        'timber'
      );
      drawDewLantern(g, lx, baseDeck + 38, lz, birchDarkRoot, elvenBrass, dewGlass, emeraldGlow);
    }

    // Center living crown blossom finial + brass ring locking exact Y_MAX = 83 (4.20m!)
    g.box(px - 2, Y_MAX - 5, cz - 3, px + 2, Y_MAX - 2, cz + 2, elvenBrass, 'brass');
    g.ellipsoid(px, Y_MAX - 3, cz, 3.2, 1.8, 3.2, ivyLeaf, 'foliage');
    g.box(px - 1, Y_MAX - 2, cz - 1, px + 1, Y_MAX, cz + 1, elvenBrass, 'brass');
  }

  // Twin graceful midspan dew-lantern crook posts soaring over center crown (no overhead bar obstructing deck!)
  for (const sz of [-1, 1]) {
    const mz = sz > 0 ? cz + 22 : cz - 23;
    const crownY = deckTopAtDx(0);
    drawPolylineTapered6(
      g,
      [
        [cx, crownY - 2, mz],
        [cx, crownY + 26, mz + sz],
        [cx, crownY + 46, mz + sz * 2],
        [cx, crownY + 52, mz],
      ],
      [2.5, 1.9, 1.55, 1.25],
      birchBark,
      'timber'
    );
    // Lush ivy crown wrap & brass blossom collar
    g.ellipsoid(cx, crownY + 44, mz + sz, 3.8, 2.5, 3.2, ivyLeaf, 'foliage');
    g.box(cx - 1, crownY + 51, mz - 1, cx + 1, crownY + 52, mz + 1, elvenBrass, 'brass');
    drawDewLantern(g, cx, crownY + 50, mz - sz, birchDarkRoot, elvenBrass, dewGlass, emeraldGlow);
  }

  return g;
}

export function buildSurfaceSpans() {
  const spans = [];
  const edges = [-4.0, -2.8, -1.4, 0.0, 1.4, 2.8, 4.0];
  for (let i = 0; i < edges.length - 1; i += 1) {
    const x0 = edges[i];
    const x1 = edges[i + 1];
    const midDx = ((x0 + x1) * 0.5) / VOXEL_SIZE_METERS;
    const topY = +((deckTopAtDx(midDx) + 1) * VOXEL_SIZE_METERS).toFixed(4);
    spans.push(Object.freeze({
      id: `span_${entryId}_${i}`,
      minX: x0,
      maxX: x1,
      minZ: -0.95,
      maxZ: 0.95,
      topY,
      bottomY: +(Math.max(0, topY - 0.35)).toFixed(4),
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: Math.abs(midDx) >= 58 ? 'ashlar' : 'timber',
    }));
  }
  return Object.freeze(spans);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishBridgeHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    heightGroundShade: 0.13,
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: entryId,
  name: '银镜林海编根拱桥',
  nameEn: 'Silverwoods Woven Root Arch Bridge',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  forbidStaticWater,
  surfaceSpans: SURFACE_SPANS,
  deckProbe: DECK_PROBE,
  buildVisual,
  build,
});

export default entry;
