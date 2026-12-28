/**
 * @file src/content/packs/buildings_civic/martial_dojos_and_training_arenas/trn_morningstar_knights_sparring_ring.js
 * Morningstar Knights' Sparring Ring (`wildflower_meadow`, `kingdom_morningstar`).
 *
 * Sculpted at VS = 0.05m (7.60m W x 5.40m H x 6.80m D -> 152 x 108 x 136 occupied vox):
 * - Octagonal cream-limestone curbed raked-sand sparring ring with inlaid sunburst medallion
 * - Wide unobstructed front entry gate (`x = 58..97`, 40 vox = 2.00m clear >= 1.80m)
 * - Carved oak double guard-rails with diagonal braces & brass collar caps around octagon
 * - Elevated crimson-and-gold striped silk master's canopy stand with Swordmaster dais,
 *   heraldic pennants, hanging lanterns, and gilded sunburst finial
 * - West wooden practice-sword & kite-shield rack, East staff/buckler rack & dry rosin barrel
 * - Glowing corner tourney braziers (`emissive_rune`) and meadow wildflower corner tufts
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clamp,
  drawBeam6,
  drawCornerQuoins,
  drawDryBarrel,
  drawHangingBanner,
  drawHangingLantern,
  drawKiteShield,
  drawPedestalBrazier,
  fillBox,
  fillEllipsoid,
  fillOctagon,
  finishDojoHandle,
  hash2,
  hash3,
  makeToneNoise,
  octNorm,
  pinFootprintBounds,
} from './dojo_helpers.js';

export const entryId = 'trn_morningstar_knights_sparring_ring';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'wildflower_meadow';
export const CANONICAL_SUB_BIOME_ID = 'dawncrest_alluvial_farmland';
export const ATLAS_BELT_ID = 'windward_meadows';
export const POLITY_ID = 'kingdom_morningstar';
export const DOOR_CLEAR_WIDTH_M = 2.0; // 40 vox unobstructed sparring entry gate (x = 58..97)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'sand',
  'timber',
  'endgrain',
  'tile',
  'fabric',
  'silk',
  'brass',
  'iron',
  'foliage',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

function drawPracticeSwordOnRack(g, x, baseY, z, bladeH, woodFn, ironFn, brassFn) {
  // Upright carved wooden practice longsword (waster) seated on rack trough
  fillBox(g, x, baseY, z, x + 1, baseY + bladeH, z + 1, woodFn, 'timber');
  fillBox(g, x - 2, baseY + bladeH - 1, z, x + 3, baseY + bladeH, z + 1, ironFn, 'iron');
  fillBox(g, x, baseY + bladeH + 1, z, x + 1, baseY + bladeH + 5, z + 1, woodFn, 'timber');
  fillBox(g, x - 1, baseY + bladeH + 6, z, x + 2, baseY + bladeH + 7, z + 1, brassFn, 'brass');
}

function drawPracticeHalberd(g, x, baseY, z, h, woodFn, ironFn, brassFn) {
  fillBox(g, x, baseY, z, x + 1, baseY + h, z + 1, woodFn, 'timber');
  fillBox(g, x - 1, baseY + h - 4, z, x + 2, baseY + h, z + 1, brassFn, 'brass');
  fillBox(g, x, baseY + h + 1, z, x + 1, baseY + h + 6, z + 1, ironFn, 'iron');
  fillBox(g, x + 2, baseY + h - 2, z, x + 4, baseY + h + 2, z + 1, ironFn, 'iron');
}

function drawFlowerTuft(g, cx, baseY, cz, leafFn, petalHex) {
  fillEllipsoid(g, cx, baseY + 1, cz, 4.2, 2.2, 4.2, leafFn, 'foliage');
  const petalFn = (x, y, z) => shadeColorHex(petalHex, 0.9 + hash3(x, y, z, 2111) * 0.2);
  for (const [ox, oz] of [[-2, -1], [1, -2], [2, 1], [-1, 2]]) {
    fillBox(g, cx + ox, baseY + 2, cz + oz, cx + ox + 1, baseY + 3, cz + oz + 1, petalFn, 'foliage');
  }
}

function buildGrid() {
  // Exact even-odd aligned grid: occupied x: 2..153 (7.60m), y: 0..107 (5.40m), z: 2..137 (6.80m)
  const g = new VoxelCraftGrid(156, 116, 140, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 2;
  const xMax = 153;
  const zMin = 2;
  const zMax = 137;
  const cx = 77.5;
  const cz = 69.5;

  // Cause-driven Morningstar meadow limestone, sunlit raked sand, carved oak, crimson & gold silk
  const graniteXZ = paint('ashlar', 0x6c7178, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.08 });
  const graniteXY = paint('ashlar', 0x62676f, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.08 });
  const limeXY = (x, y, z) => shadeColorHex(dressedBlockColor(x, y, z, {
    baseHex: 0xebe3d0,
    plane: 'xy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0xb6a88e,
    variation: 0.07,
    seed: 2113,
  }), y <= 14 ? 0.91 : 1.0);
  const limeTrim = paint('ashlar', 0xf2ebdc, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.05 });
  const sandPitFn = (x, y, z) => {
    const r = Math.hypot(x - cx, z - cz);
    const ripple = Math.sin(r * 0.65) * 0.5 + 0.5;
    const grain = hash2(x >> 1, z >> 1, 2129) * 0.25;
    return lerpColorHex(0xc8a974, 0xead2a2, clamp(ripple * 0.68 + grain, 0, 1));
  };
  const oakFn = paint('timber', 0x734d2e, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.08 });
  const oakDarkFn = paint('timber', 0x4b311d, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.07 });
  const oakLightFn = paint('timber', 0x9c7244, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.07 });
  const endgrainFn = paint('endgrain', 0xa67a4e, { variance: 0.07 });
  const clayTileFn = paint('tile', 0xa83b2a, { plane: 'xz', blockW: 6, blockD: 4, variance: 0.08 });
  const crimsonCloth = (x, y, z) => lerpColorHex(0x8e1f27, 0xb82e36, hash2(x >> 1, y >> 1, 2131));
  const ivoryCloth = (x, y, z) => lerpColorHex(0xe2d6bc, 0xf0e8d5, hash2(x >> 1, y >> 1, 2137));
  const cobaltCloth = (x, y, z) => lerpColorHex(0x23447c, 0x345da0, hash2(x >> 1, y >> 1, 2141));
  const canopyStripe = (x, y, z) => {
    const band = Math.floor((x - 36) / 5) % 2;
    return band === 0 ? 0xa3202a : 0xe8c45e;
  };
  const brassFn = (x, y, z) => lerpColorHex(0xc89630, 0xf4d46e, Math.sin(x * 0.28 + y * 0.26 + z * 0.31) * 0.5 + 0.5);
  const ironFn = paint('metal', 0x2e333a, { variance: 0.05 });
  const leafFn = makeToneNoise(0x3a6c2d, 0x629e44, 2143, 1);
  const glowFn = (x, y, z) => {
    const p = Math.sin(x * 0.36 + y * 0.39 + z * 0.3) * 0.5 + 0.5;
    return p > 0.62 ? 0xfff2c2 : p > 0.28 ? 0xffbb48 : 0xe0751c;
  };

  // ---------------------------------------------------------------------------
  // 1. Grounded Terrace Base, Meadow Corner Tufts & Octagonal Sparring Ring (y = 0..5)
  // ---------------------------------------------------------------------------
  fillBox(g, xMin, 0, zMin, xMax, 1, zMax, graniteXZ, 'stone');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, graniteXZ, 'stone');

  // Outer stepped stone ring terrace & front approach walkway
  fillOctagon(g, cx, cz, 2, 3, 66, graniteXZ, 'stone');
  fillBox(g, 52, 2, 114, 103, 3, zMax, graniteXZ, 'stone');
  fillBox(g, 56, 2, zMax - 3, 99, 3, zMax, limeTrim, 'ashlar');
  fillBox(g, 56, 4, 116, 99, 4, 133, limeTrim, 'ashlar');

  // Octagonal dressed cream-limestone ring curb (`r = 56..62`, top y = 5)
  fillOctagon(g, cx, cz, 2, 5, 62, limeXY, 'ashlar', 54);
  // Open front gate notch in curb (`x = 58..97`, `z = 112..137`) lowered to y = 4 threshold
  fillBox(g, 58, 5, 112, 97, 6, 137, limeTrim, 'ashlar');
  g.clearBox(58, 5, 112, 97, 8, 137);
  fillBox(g, 58, 2, 112, 97, 4, 133, limeTrim, 'ashlar');

  // Warm sunlit raked sparring sand pit (`y = 2..4`, flat top y = 4 -> 0.25m floor!)
  fillOctagon(g, cx, cz, 2, 4, 54.5, sandPitFn, 'sand');
  // Flush inlaid knightly sunburst compass medallion centered in sparring pit
  for (let z = Math.floor(cz - 22); z <= Math.ceil(cz + 22); z += 1) {
    for (let x = Math.floor(cx - 22); x <= Math.ceil(cx + 22); x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      if (r >= 19.5 && r <= 21.5) {
        g.set(x, 4, z, limeTrim(x, 4, z), 'ashlar');
      } else if (r >= 5.5 && r <= 19.5) {
        const spoke = Math.abs(Math.sin(ang * 4));
        if (spoke < 0.14 && r < 18.5) {
          g.set(x, 4, z, clayTileFn(x, 4, z), 'tile');
        }
      } else if (r <= 5.5) {
        g.set(x, 4, z, r <= 2.6 ? clayTileFn(x, 4, z) : limeTrim(x, 4, z), r <= 2.6 ? 'tile' : 'ashlar');
      }
    }
  }

  // Lush meadow wildflower turf tufts softening all four outer square corners
  for (const [fx, fz, bloom] of [
    [13, 14, 0xf3d259],
    [142, 14, 0xe86b7a],
    [13, 124, 0x80a8f0],
    [142, 124, 0xf3d259],
  ]) {
    fillEllipsoid(g, fx, 2, fz, 8.0, 2.2, 8.0, leafFn, 'foliage');
    drawFlowerTuft(g, fx - 2, 3, fz + 1, leafFn, bloom);
    drawFlowerTuft(g, fx + 3, 3, fz - 2, leafFn, 0xf5efe0);
  }

  // ---------------------------------------------------------------------------
  // 2. Octagonal Carved Timber Guard-Rails & Gate Piers (y = 6..32)
  // ---------------------------------------------------------------------------
  // 8 octagonal vertices placed precisely on the curb ring (`r = 58`)
  const octPts = [];
  const s = 0.92388;
  const c = 0.38268;
  const rPost = 58;
  // Counterclockwise around front gate gap so front spans between gate piers
  const rawVerts = [
    [cx + rPost * c, cz + rPost * s], // 0: front-right gate corner
    [cx + rPost * s, cz + rPost * c], // 1: east-front
    [cx + rPost * s, cz - rPost * c], // 2: east-rear
    [cx + rPost * c, cz - rPost * s], // 3: rear-right
    [cx - rPost * c, cz - rPost * s], // 4: rear-left
    [cx - rPost * s, cz - rPost * c], // 5: west-rear
    [cx - rPost * s, cz + rPost * c], // 6: west-front
    [cx - rPost * c, cz + rPost * s], // 7: front-left gate corner
  ];
  for (const [vx, vz] of rawVerts) {
    octPts.push([Math.round(vx), Math.round(vz)]);
  }

  // Carved oak guard-rail segments (skip segment 7->0 front gate and 3->4 rear stand)
  const railSegments = [
    [0, 1],
    [1, 2],
    [2, 3],
    [4, 5],
    [5, 6],
    [6, 7],
  ];
  for (const [i0, i1] of railSegments) {
    const [ax, az] = octPts[i0];
    const [bx, bz] = octPts[i1];
    // Top beveled oak handrail (y = 22..24)
    drawBeam6(g, ax, 22, az, bx, 22, bz, oakLightFn, 'timber', 2, 2, 2);
    // Mid carved rail (y = 14..15)
    drawBeam6(g, ax, 14, az, bx, 14, bz, oakFn, 'timber', 1, 1, 1);
    // Lower kick-plate rail (y = 6..8)
    drawBeam6(g, ax, 6, az, bx, 6, bz, oakDarkFn, 'timber', 1, 2, 1);
    // Baluster posts & diagonal X-braces inside each rail bay
    const midX = Math.round((ax + bx) * 0.5);
    const midZ = Math.round((az + bz) * 0.5);
    fillBox(g, midX - 1, 6, midZ - 1, midX + 2, 24, midZ + 2, oakDarkFn, 'timber');
    fillBox(g, midX - 1, 25, midZ - 1, midX + 2, 26, midZ + 2, brassFn, 'brass');
    drawBeam6(g, ax, 8, az, midX, 21, midZ, oakFn, 'timber', 1, 0, 1);
    drawBeam6(g, bx, 8, bz, midX, 21, midZ, oakFn, 'timber', 1, 0, 1);
  }

  // Solid corner newel posts with iron straps & brass pyramidal caps
  for (let i = 0; i < octPts.length; i += 1) {
    const [px, pz] = octPts[i];
    if (i === 0 || i === 7) continue; // front gate has grand stone piers instead
    fillBox(g, px - 2, 6, pz - 2, px + 3, 27, pz + 3, oakDarkFn, 'timber');
    fillBox(g, px - 3, 20, pz - 3, px + 4, 21, pz + 4, ironFn, 'iron');
    fillBox(g, px - 2, 28, pz - 2, px + 3, 29, pz + 3, brassFn, 'brass');
    fillBox(g, px - 1, 30, pz - 1, px + 2, 31, pz + 2, brassFn, 'brass');
    // Endgrain stud on outward sides
    fillBox(g, px, 23, pz + (pz > cz ? 3 : -3), px + 1, 24, pz + (pz > cz ? 3 : -3), endgrainFn, 'endgrain');
  }

  // Wide open front entry gate piers (`x = 58..97` 100% clear -> 2.00m wide!)
  for (const [px0, px1, sx] of [[45, 56, -1], [99, 110, 1]]) {
    fillBox(g, px0, 2, 114, px1, 13, 125, graniteXY, 'stone');
    fillBox(g, px0, 14, 114, px1, 34, 125, limeXY, 'ashlar');
    fillBox(g, px0 - 1, 34, 113, px1 + 1, 36, 126, limeTrim, 'ashlar');
    drawCornerQuoins(g, sx < 0 ? px0 - 1 : px1 + 1, 126, sx < 0 ? 1 : -1, -1, 14, 33, limeTrim, 'ashlar');
    // Hanging crimson-and-gold heraldic pennant on outer pier front face
    drawHangingBanner(g, Math.round((px0 + px1) * 0.5), 31, 126, 1, 3, 14, crimsonCloth, brassFn, ironFn, 'silk');
    // Glowing corner tourney brazier crowning each gate pier (`y = 37..49`)
    drawPedestalBrazier(g, Math.round((px0 + px1) * 0.5) - 1, 37, 119, 2, graniteXY, 'stone', ironFn, brassFn, glowFn);
  }

  // Additional glowing corner tourney braziers flanking outer octagon sides
  for (const [bx, bz] of [[28, 100], [126, 100], [28, 38], [126, 38]]) {
    drawPedestalBrazier(g, bx, 2, bz, 18, limeXY, 'ashlar', ironFn, brassFn, glowFn);
  }

  // ---------------------------------------------------------------------------
  // 3. Elevated Crimson-and-Gold Master's Canopy Stand (Rear -Z Arc)
  // ---------------------------------------------------------------------------
  const sx0 = 38;
  const sx1 = 117;
  const sz0 = 8;
  const sz1 = 36;
  // Stone dais plinth & stepped wing risers (leaves front ring x = 58..97, z >= 42 wide open)
  fillBox(g, sx0, 2, sz0, sx1, 11, sz1, limeXY, 'ashlar');
  fillBox(g, sx0 - 1, 2, sz0 - 1, sx1 + 1, 5, sz1 + 1, graniteXY, 'stone');
  fillBox(g, sx0 + 2, 12, sz0 + 2, sx1 - 2, 13, sz1 - 2, oakFn, 'timber');
  // Central stone viewing stair flush on front of dais (`z = 37..40` -> z >= 42 unobstructed!)
  fillBox(g, 64, 5, 37, 91, 9, 38, limeTrim, 'ashlar');
  fillBox(g, 64, 5, 39, 91, 6, 40, limeTrim, 'ashlar');

  // Low front balcony balustrade flanking viewing stair
  for (const [bx0, bx1] of [[sx0 + 2, 62], [93, sx1 - 2]]) {
    fillBox(g, bx0, 14, sz1 - 3, bx1, 16, sz1 - 2, oakDarkFn, 'timber');
    fillBox(g, bx0, 25, sz1 - 3, bx1, 27, sz1 - 1, oakLightFn, 'timber');
    for (let bx = bx0 + 2; bx <= bx1 - 2; bx += 6) {
      fillBox(g, bx, 16, sz1 - 3, bx + 1, 24, sz1 - 2, oakFn, 'timber');
    }
  }
  // Ornate carved back tapestry wall with framing oak posts
  fillBox(g, sx0 + 2, 14, sz0 + 2, sx1 - 2, 54, sz0 + 5, oakDarkFn, 'timber');
  fillBox(g, sx0 + 8, 20, sz0 + 5, sx1 - 8, 49, sz0 + 6, crimsonCloth, 'silk');
  // Gold sunburst diamond emblem woven onto stand backcloth
  for (let y = 24; y <= 45; y += 1) {
    for (let x = 67; x <= 88; x += 1) {
      const m = Math.abs(x - cx) + Math.abs(y - 34.5);
      if (m <= 7 || (m >= 10 && m <= 11.5)) {
        g.set(x, y, sz0 + 6, brassFn(x, y, sz0 + 6), 'brass');
      }
    }
  }
  // Rear exterior masonry & half-timber relief on stand back face (clean from back-view shots!)
  fillBox(g, sx0 + 2, 13, sz0 + 1, sx1 - 2, 15, sz0 + 1, oakLightFn, 'timber');
  fillBox(g, sx0 + 2, 34, sz0 + 1, sx1 - 2, 36, sz0 + 1, oakLightFn, 'timber');
  fillBox(g, sx0 + 2, 51, sz0 + 1, sx1 - 2, 54, sz0 + 1, oakLightFn, 'timber');
  for (const bx of [45, 76, 108]) {
    fillBox(g, bx, 14, sz0 + 1, bx + 2, 52, sz0 + 1, oakLightFn, 'timber');
  }
  drawBeam6(g, sx0 + 5, 16, sz0 + 1, 56, 33, sz0 + 1, oakFn, 'timber', 1, 0, 0);
  drawBeam6(g, sx1 - 6, 16, sz0 + 1, 99, 33, sz0 + 1, oakFn, 'timber', 1, 0, 0);
  drawCornerQuoins(g, sx0 + 1, sz0 + 1, 1, 1, 12, 52, limeTrim, 'ashlar');
  drawCornerQuoins(g, sx1 - 1, sz0 + 1, -1, 1, 12, 52, limeTrim, 'ashlar');
  drawHangingBanner(g, 56, 48, sz0 + 2, -1, 4, 20, crimsonCloth, brassFn, ironFn, 'silk');
  drawHangingBanner(g, 99, 48, sz0 + 2, -1, 4, 20, crimsonCloth, brassFn, ironFn, 'silk');

  // Four stout oak canopy corner posts & cross-ties
  for (const [px0, px1] of [[sx0 + 2, sx0 + 7], [sx1 - 7, sx1 - 2]]) {
    for (const [pz0, pz1] of [[sz0 + 2, sz0 + 7], [sz1 - 7, sz1 - 2]]) {
      fillBox(g, px0, 14, pz0, px1, 70, pz1, oakDarkFn, 'timber');
      fillBox(g, px0 - 1, 14, pz0 - 1, px1 + 1, 16, pz1 + 1, ironFn, 'iron');
      fillBox(g, px0 - 1, 56, pz0 - 1, px1 + 1, 58, pz1 + 1, brassFn, 'brass');
    }
  }
  fillBox(g, sx0 + 1, 66, sz0 + 2, sx1 - 1, 70, sz0 + 6, oakDarkFn, 'timber');
  fillBox(g, sx0 + 1, 66, sz1 - 6, sx1 - 1, 70, sz1 - 2, oakDarkFn, 'timber');
  fillBox(g, sx0 + 2, 66, sz0 + 2, sx0 + 6, 70, sz1 - 2, oakDarkFn, 'timber');
  fillBox(g, sx1 - 6, 66, sz0 + 2, sx1 - 2, 70, sz1 - 2, oakDarkFn, 'timber');
  // Exposed timber beam endgrain caps
  fillBox(g, sx0 - 1, 67, sz1 - 5, sx0, 69, sz1 - 3, endgrainFn, 'endgrain');
  fillBox(g, sx1, 67, sz1 - 5, sx1 + 1, 69, sz1 - 3, endgrainFn, 'endgrain');

  // Sweeping crimson-and-gold striped silk hipped pavilion canopy (`y = 68..96`)
  for (let step = 0; step <= 26; step += 1) {
    const t = step / 26;
    const insetX = Math.round(t * 36);
    const insetZ = Math.round(t * 14);
    const y = 69 + step;
    const sag = Math.round(Math.sin(t * Math.PI) * 1.5);
    const lx0 = sx0 - 4 + insetX;
    const lx1 = sx1 + 4 - insetX;
    const lz0 = sz0 - 3 + insetZ;
    const lz1 = sz1 + 3 - insetZ;
    if (lx0 > lx1 || lz0 > lz1) continue;
    fillBox(g, lx0, y - sag, lz0, lx1, y - sag + 2, lz1, canopyStripe, 'fabric');
  }
  // Hollow canopy ceiling underside slightly for real depth & AO while keeping roof 3-vox thick
  g.clearBox(sx0 + 6, 68, sz0 + 6, sx1 - 6, 73, sz1 - 6);
  // Decorative scalloped valance fringe hanging cleanly around canopy eaves
  for (let x = sx0 - 4; x <= sx1 + 4; x += 1) {
    const drop = 5 + ((Math.floor((x - sx0) / 3) % 2) * 2);
    fillBox(g, x, 69 - drop, sz1 + 3, x, 70, sz1 + 4, canopyStripe, 'silk');
    fillBox(g, x, 69 - drop, sz0 - 4, x, 70, sz0 - 3, canopyStripe, 'silk');
  }
  // Ridge tile cap & 2x2x2-capped gilded Morningstar sunburst finial (`y = 95..107` -> 5.40m!)
  fillBox(g, 66, 94, 19, 89, 97, 25, clayTileFn, 'tile');
  fillBox(g, 74, 97, 20, 81, 100, 24, brassFn, 'brass');
  fillBox(g, 76, 101, 21, 79, 107, 23, brassFn, 'brass');
  fillBox(g, 72, 103, 21, 83, 104, 23, brassFn, 'brass');
  // Twin hanging tourney lanterns under canopy front beam (`y >= 54`)
  drawHangingLantern(g, 52, 66, sz1 - 4, 3, ironFn, 'iron', brassFn, glowFn, 'brass');
  drawHangingLantern(g, 102, 66, sz1 - 4, 3, ironFn, 'iron', brassFn, glowFn, 'brass');

  // Swordmaster's carved oak seat & trophy helm pedestal inside stand
  fillBox(g, 72, 14, 15, 83, 21, 23, oakDarkFn, 'timber');
  fillBox(g, 72, 22, 15, 83, 35, 17, oakFn, 'timber');
  fillBox(g, 74, 22, 18, 81, 23, 22, crimsonCloth, 'silk');
  // Side arm rests & brass tourney trophy stand
  fillBox(g, 72, 22, 18, 73, 26, 23, oakLightFn, 'timber');
  fillBox(g, 82, 22, 18, 83, 26, 23, oakLightFn, 'timber');
  fillBox(g, 54, 14, 17, 61, 25, 24, oakDarkFn, 'timber');
  fillBox(g, 56, 26, 19, 59, 32, 22, brassFn, 'brass'); // gilded chalice/helm trophy
  fillBox(g, 94, 14, 17, 101, 25, 24, oakDarkFn, 'timber');
  fillBox(g, 96, 26, 19, 99, 32, 22, ironFn, 'iron'); // iron knight helm

  // ---------------------------------------------------------------------------
  // 4. West Wooden Practice-Sword & Kite-Shield Rack (x = 26..38, z = 54..86)
  // ---------------------------------------------------------------------------
  const wrX = 30;
  fillBox(g, wrX - 3, 5, 56, wrX + 3, 7, 84, oakDarkFn, 'timber');
  for (const rz of [56, 82]) {
    fillBox(g, wrX - 2, 7, rz, wrX + 2, 26, rz + 2, oakFn, 'timber');
    fillBox(g, wrX - 3, 25, rz - 1, wrX + 3, 27, rz + 3, endgrainFn, 'endgrain');
  }
  fillBox(g, wrX - 1, 13, 57, wrX + 1, 15, 83, oakLightFn, 'timber');
  fillBox(g, wrX - 1, 22, 57, wrX + 1, 24, 83, oakLightFn, 'timber');
  // 5 upright wooden practice longswords seated solidly on lower trough
  for (const sz of [60, 65, 70, 75, 80]) {
    drawPracticeSwordOnRack(g, wrX + 1, 7, sz, 15, oakLightFn, ironFn, brassFn);
  }
  // 3 leaning heraldic kite shields facing inward into the sparring ring (+X)
  drawKiteShield(g, wrX + 4, 5, 61, 4, 16, 'x', 1, crimsonCloth, ironFn, brassFn, 'silk');
  drawKiteShield(g, wrX + 4, 5, 70, 4, 16, 'x', 1, ivoryCloth, ironFn, brassFn, 'fabric');
  drawKiteShield(g, wrX + 4, 5, 79, 4, 16, 'x', 1, cobaltCloth, ironFn, brassFn, 'silk');

  // ---------------------------------------------------------------------------
  // 5. East Practice Halberd Rack, Dry Rosin Barrel & Oak Bench (x = 117..131)
  // ---------------------------------------------------------------------------
  const erX = 124;
  fillBox(g, erX - 3, 5, 56, erX + 3, 7, 78, oakDarkFn, 'timber');
  for (const rz of [56, 76]) {
    fillBox(g, erX - 2, 7, rz, erX + 2, 26, rz + 2, oakFn, 'timber');
  }
  fillBox(g, erX - 1, 18, 57, erX + 1, 20, 77, oakLightFn, 'timber');
  for (const hz of [60, 65, 70, 74]) {
    drawPracticeHalberd(g, erX - 1, 7, hz, 22, oakLightFn, ironFn, brassFn);
  }
  drawKiteShield(g, erX - 5, 5, 62, 4, 16, 'x', -1, crimsonCloth, ironFn, brassFn, 'silk');
  drawKiteShield(g, erX - 5, 5, 72, 4, 16, 'x', -1, cobaltCloth, ironFn, brassFn, 'silk');
  // Dry iron-hooped rosin/chalk barrel (hollow shell, ZERO static fluid!)
  drawDryBarrel(g, 123, 5, 86, 15, 5.2, oakFn, ironFn);
  // Low fighters' oak resting bench on East curb side
  fillBox(g, 118, 5, 44, 128, 12, 46, oakDarkFn, 'timber');
  fillBox(g, 118, 5, 51, 128, 12, 53, oakDarkFn, 'timber');
  fillBox(g, 117, 13, 43, 129, 15, 54, oakLightFn, 'timber');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_entry_gate_lane`,
      minX: -1.0,
      maxX: 1.0,
      minZ: 1.6,
      maxZ: 3.4,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_sparring_sand_ring`,
      minX: -2.0,
      maxX: 2.0,
      minZ: -1.4,
      maxZ: 2.0,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'sand',
    }),
    Object.freeze({
      id: `span_${entryId}_masters_dais`,
      minX: -1.9,
      maxX: 1.9,
      minZ: -3.0,
      maxZ: -1.7,
      topY: 0.7,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_front_apron`,
      minX: -3.6,
      maxX: 3.6,
      minZ: 2.8,
      maxZ: 3.4,
      topY: 0.1,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishDojoHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
    heightGroundShade: 0.1,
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
  name: '晨星骑士比武演练环场',
  nameEn: "Morningstar Knights' Sparring Ring",
  biomeId: BIOME_ID,
  canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  fluidContainers,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
