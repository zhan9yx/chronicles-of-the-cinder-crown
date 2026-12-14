/**
 * @file src/content/packs/cultures/neutral_mistfen_apothecary_coven/mistfenVoxelMesher.js
 * Lazy micro-voxel greedy geometry builder, 6-neighborhood BFS zero-floating-voxel verifier,
 * and ResourceScope deterministic disposal for all 12 Mistfen Apothecary Coven cultural assets.
 */

import { MISTFEN_PALETTE, MISTFEN_SHARED_MATERIALS } from './mistfenCultureSpecs.js';

const BUILDING_FOUNDATION_MIN_Y = -2.4;
const BUILDING_FOUNDATION_MIN_IY = -10;

const PART_A = 1;
const PART_B = 2;
const PART_C = 3;
const PART_ROOF = 4;

const PROSPERITY_FACTORS = Object.freeze({
  ruined: 0.76,
  weathered: 0.9,
  flourishing: 1.0,
  prosperous: 1.06,
});

function shadeHex(hex, factor) {
  if (Math.abs(factor - 1) < 1e-4) return hex >>> 0;
  const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 0xff) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 0xff) * factor)));
  const b = Math.min(255, Math.max(0, Math.round((hex & 0xff) * factor)));
  return ((r << 16) | (g << 8) | b) >>> 0;
}

function blendHex(hexA, hexB, weightB) {
  const wA = 1 - weightB;
  const r = Math.min(
    255,
    Math.max(0, Math.round(((hexA >> 16) & 0xff) * wA + ((hexB >> 16) & 0xff) * weightB))
  );
  const g = Math.min(
    255,
    Math.max(0, Math.round(((hexA >> 8) & 0xff) * wA + ((hexB >> 8) & 0xff) * weightB))
  );
  const b = Math.min(
    255,
    Math.max(0, Math.round((hexA & 0xff) * wA + (hexB & 0xff) * weightB))
  );
  return ((r << 16) | (g << 8) | b) >>> 0;
}

function hexToRgbNormalized(hex) {
  return [
    ((hex >> 16) & 0xff) / 255,
    ((hex >> 8) & 0xff) / 255,
    (hex & 0xff) / 255,
  ];
}

class MicroVoxelGrid {
  constructor(minX, maxX, minY, maxY, minZ, maxZ) {
    this.minX = minX;
    this.maxX = maxX;
    this.minY = minY;
    this.maxY = maxY;
    this.minZ = minZ;
    this.maxZ = maxZ;
    this.sizeX = maxX - minX + 1;
    this.sizeY = maxY - minY + 1;
    this.sizeZ = maxZ - minZ + 1;
    const total = this.sizeX * this.sizeY * this.sizeZ;
    this.parts = new Uint8Array(total);
    this.colors = new Uint32Array(total);
    this.structuralBoxCountByPart = [0, 0, 0, 0, 0];
  }

  inBounds(ix, iy, iz) {
    return (
      ix >= this.minX &&
      ix <= this.maxX &&
      iy >= this.minY &&
      iy <= this.maxY &&
      iz >= this.minZ &&
      iz <= this.maxZ
    );
  }

  index(ix, iy, iz) {
    return (
      ((iy - this.minY) * this.sizeZ + (iz - this.minZ)) * this.sizeX +
      (ix - this.minX)
    );
  }

  set(ix, iy, iz, part, colorHex) {
    if (!this.inBounds(ix, iy, iz)) return;
    const idx = this.index(ix, iy, iz);
    this.parts[idx] = part;
    this.colors[idx] = colorHex >>> 0;
  }

  getPart(ix, iy, iz) {
    if (!this.inBounds(ix, iy, iz)) return 0;
    return this.parts[this.index(ix, iy, iz)];
  }

  fillBox(ix0, iy0, iz0, ix1, iy1, iz1, part, colorHex) {
    if (part >= 1 && part <= 4) {
      this.structuralBoxCountByPart[part] += 1;
    }
    const x0 = Math.max(this.minX, Math.min(ix0, ix1));
    const x1 = Math.min(this.maxX, Math.max(ix0, ix1));
    const y0 = Math.max(this.minY, Math.min(iy0, iy1));
    const y1 = Math.min(this.maxY, Math.max(iy0, iy1));
    const z0 = Math.max(this.minZ, Math.min(iz0, iz1));
    const z1 = Math.min(this.maxZ, Math.max(iz0, iz1));
    const c = colorHex >>> 0;
    for (let iy = y0; iy <= y1; iy += 1) {
      for (let iz = z0; iz <= z1; iz += 1) {
        for (let ix = x0; ix <= x1; ix += 1) {
          const idx = this.index(ix, iy, iz);
          this.parts[idx] = part;
          this.colors[idx] = c;
        }
      }
    }
  }

  carveBox(ix0, iy0, iz0, ix1, iy1, iz1) {
    const x0 = Math.max(this.minX, Math.min(ix0, ix1));
    const x1 = Math.min(this.maxX, Math.max(ix0, ix1));
    const y0 = Math.max(this.minY, Math.min(iy0, iy1));
    const y1 = Math.min(this.maxY, Math.max(iy0, iy1));
    const z0 = Math.max(this.minZ, Math.min(iz0, iz1));
    const z1 = Math.min(this.maxZ, Math.max(iz0, iz1));
    for (let iy = y0; iy <= y1; iy += 1) {
      for (let iz = z0; iz <= z1; iz += 1) {
        for (let ix = x0; ix <= x1; ix += 1) {
          const idx = this.index(ix, iy, iz);
          this.parts[idx] = 0;
          this.colors[idx] = 0;
        }
      }
    }
  }
}

const SCULPT_VOXEL_ENVELOPES = Object.freeze({
  stilted_apothecary_hall: Object.freeze({
    minX: -20, maxX: 19, minY: BUILDING_FOUNDATION_MIN_IY, maxY: 31, minZ: -16, maxZ: 16,
    submergedMinY: BUILDING_FOUNDATION_MIN_Y,
  }),
  indigo_dyeworks_pavilion: Object.freeze({
    minX: -20, maxX: 19, minY: BUILDING_FOUNDATION_MIN_IY, maxY: 21, minZ: -15, maxZ: 15,
    submergedMinY: BUILDING_FOUNDATION_MIN_Y,
  }),
  dye_vat_workbench: Object.freeze({
    minX: -14, maxX: 13, minY: 0, maxY: 25, minZ: -14, maxZ: 13,
  }),
  bamboo_censer_screen: Object.freeze({
    minX: -14, maxX: 13, minY: 0, maxY: 34, minZ: -6, maxZ: 5,
  }),
  indigo_batik_robe: Object.freeze({
    minX: -11, maxX: 10, minY: 0, maxY: 27, minZ: -5, maxZ: 4,
  }),
  reed_rain_cape: Object.freeze({
    minX: -11, maxX: 10, minY: 0, maxY: 29, minZ: -6, maxZ: 5,
  }),
  bamboo_herb_sickle_staff: Object.freeze({
    minX: -6, maxX: 5, minY: 0, maxY: 74, minZ: -3, maxZ: 2,
  }),
  gourd_hulusi_flute: Object.freeze({
    minX: -4, maxX: 3, minY: 0, maxY: 27, minZ: -3, maxZ: 2,
  }),
  black_pottery_turtle_broth: Object.freeze({
    minX: -7, maxX: 6, minY: 0, maxY: 13, minZ: -7, maxZ: 6,
  }),
  bamboo_tube_lotus_rice: Object.freeze({
    minX: -9, maxX: 8, minY: 0, maxY: 9, minZ: -5, maxZ: 4,
  }),
  ghost_orchid_indigo_flora: Object.freeze({
    minX: -10, maxX: 9, minY: 0, maxY: 19, minZ: -10, maxZ: 9,
  }),
  celadon_bezoar_gourd: Object.freeze({
    minX: -5, maxX: 4, minY: 0, maxY: 15, minZ: -5, maxZ: 4,
  }),
});

/**
 * Computes exact AabbBounds in meters for each of the 12 Mistfen cultural assets.
 */
export function computeMistfenAssetBounds(spec) {
  const env = SCULPT_VOXEL_ENVELOPES[spec.sculptKind];
  const v = spec.voxelSizeMeters;
  const minY = env.submergedMinY !== undefined ? env.submergedMinY : 0;
  const round4 = (n) => Math.round(n * 10000) / 10000;
  return Object.freeze({
    min: Object.freeze({
      x: round4(env.minX * v),
      y: minY,
      z: round4(env.minZ * v),
    }),
    max: Object.freeze({
      x: round4((env.maxX + 1) * v),
      y: round4((env.maxY + 1) * v),
      z: round4((env.maxZ + 1) * v),
    }),
  });
}

/**
 * Stamps one of the 12 Mistfen cultural assets into a micro-voxel 3D grid.
 */
export function stampMistfenVoxelGrid(spec, options = {}) {
  const env = SCULPT_VOXEL_ENVELOPES[spec.sculptKind];
  const grid = new MicroVoxelGrid(env.minX, env.maxX, env.minY, env.maxY, env.minZ, env.maxZ);
  const factor = PROSPERITY_FACTORS[options.prosperityState] || 1.0;
  const P = {};
  for (const [k, hex] of Object.entries(MISTFEN_PALETTE)) {
    P[k] = shadeHex(hex, factor);
  }

  switch (spec.sculptKind) {
    case 'stilted_apothecary_hall': {
      // L1: -2.4m mossy bluestone damp-proof stilt piers & stepped terrace plinth (-17..16, -14..14)
      grid.fillBox(-17, BUILDING_FOUNDATION_MIN_IY, -14, 16, -6, 14, PART_A, P.mossyBluestoneDark);
      grid.fillBox(-16, -5, -13, 15, -1, 13, PART_A, P.mossyBluestoneLight);
      // Projecting mossy dressed-stone corner & mid-bay stilt piers + swamp-moss watermarks
      for (const bx of [-18, -10, -2, 6, 15]) {
        for (const bz of [-15, 13]) {
          grid.fillBox(bx, BUILDING_FOUNDATION_MIN_IY, bz, bx + 1, 0, bz + 1, PART_A, P.mossyBluestoneDark);
          grid.fillBox(bx, -4, bz, bx + 1, -2, bz + 1, PART_A, P.swampMossGreen);
        }
      }
      for (const bz of [-9, -1, 7]) {
        grid.fillBox(-18, BUILDING_FOUNDATION_MIN_IY, bz, -17, 0, bz + 1, PART_A, P.mossyBluestoneDark);
      }
      // Front stepped bluestone porch apron leading to 1.75m doorway (ix = -3..3)
      grid.fillBox(-4, BUILDING_FOUNDATION_MIN_IY, 14, 4, -1, 15, PART_A, P.mossyBluestoneLight);

      // Checkerboard bitter-bamboo & bluestone ground clinic floor (iy = -1)
      for (let iz = -12; iz <= 12; iz += 1) {
        for (let ix = -15; ix <= 14; ix += 1) {
          const tile = ((ix >> 2) + (iz >> 2)) & 1;
          grid.set(ix, -1, iz, PART_B, tile === 0 ? P.bitterBambooCulm : P.bitterBambooAged);
        }
      }

      // L2 & L3: Ground story bluestone damp-proof base (iy=0..1), woven bamboo-splint wainscoting (iy=2..4),
      // and warm lime-plaster bays framed by bitter-bamboo mortised stiles (< 1.25m bay spacing, iy=5..12)
      for (let iy = 0; iy <= 12; iy += 1) {
        for (let ix = -16; ix <= 15; ix += 1) {
          for (const iz of [12, -13]) {
            let hex = P.plasterLimeWarm;
            let part = PART_A;
            if (iy <= 1) {
              hex = ((ix >> 1) & 1) === 0 ? P.mossyBluestoneLight : P.mossyBluestoneDark;
            } else if (iy <= 4) {
              part = PART_B;
              hex = ((ix + iy) & 1) === 0 ? P.bitterBambooCulm : P.bitterBambooAged;
            } else if (iy === 5 || iy === 12 || ((ix + 16) % 5) === 0) {
              part = PART_B;
              hex = iy === 12 ? P.purpleBambooDark : P.bitterBambooAged;
            }
            grid.set(ix, iy, iz, part, hex);
          }
        }
        for (let iz = -12; iz <= 11; iz += 1) {
          for (const ix of [-16, 15]) {
            let hex = P.plasterLimeWarm;
            let part = PART_A;
            if (iy <= 1) {
              hex = ((iz >> 1) & 1) === 0 ? P.mossyBluestoneLight : P.mossyBluestoneDark;
            } else if (iy <= 4) {
              part = PART_B;
              hex = ((iz + iy) & 1) === 0 ? P.bitterBambooCulm : P.bitterBambooAged;
            } else if (iy === 5 || iy === 12 || ((iz + 13) % 5) === 0) {
              part = PART_B;
              hex = iy === 12 ? P.purpleBambooDark : P.bitterBambooAged;
            }
            grid.set(ix, iy, iz, part, hex);
          }
        }
      }

      // L5: Unobstructed 1.75m (7 voxels: ix = -3..3) x 2.50m (iy = 0..9) front portal + cantilevered bamboo rain awning
      grid.carveBox(-3, 0, 12, 3, 9, 13);
      grid.fillBox(-4, 0, 12, -4, 11, 13, PART_B, P.purpleBambooDark);
      grid.fillBox(4, 0, 12, 4, 11, 13, PART_B, P.purpleBambooDark);
      grid.fillBox(-4, 10, 12, 4, 10, 13, PART_B, P.bitterBambooAged);
      // Cantilevered rain awning + L7 Hundred-Herb wooden plaque signboard under awning
      grid.fillBox(-5, 11, 13, 5, 11, 15, PART_B, P.reedThatchRoof);
      grid.fillBox(-4, 12, 13, 4, 12, 14, PART_B, P.stackedTileBrown);
      grid.fillBox(-2, 10, 14, 2, 10, 14, PART_C, P.purpleBambooDark);
      grid.fillBox(-1, 10, 14, 1, 10, 14, PART_C, P.turmericOchreDye);
      grid.set(-2, 10, 14, PART_C, P.cinnabarCordRed);
      grid.set(2, 10, 14, PART_C, P.cinnabarCordRed);

      // Interior herbal consultation partition wall (iz = -2)
      grid.fillBox(-15, 0, -2, 14, 12, -2, PART_B, P.bitterBambooCulm);
      grid.carveBox(-3, 0, -2, 3, 8, -2);

      // External east bitter-bamboo stair bay (ix = 16..18, iz = -5..4) grounded down to -2.4m
      grid.fillBox(16, BUILDING_FOUNDATION_MIN_IY, -5, 18, -1, 4, PART_A, P.mossyBluestoneDark);
      for (let s = 0; s < 10; s += 1) {
        const iz = 4 - s;
        const topIy = Math.min(12, Math.round(((s + 1) * 12) / 10));
        grid.fillBox(16, 0, iz, 18, topIy, iz, PART_B, (s & 1) === 0 ? P.bitterBambooAged : P.bitterBambooCulm);
      }
      grid.fillBox(18, 1, -5, 18, 14, 4, PART_B, P.purpleBambooDark);

      // L2: Double-tier mortised bitter-bamboo stilt trusses & diagonal knee braces supporting jettied 2F gallery
      for (const bx of [-16, -11, -6, 6, 11, 15]) {
        for (const [zWall, zSign] of [[12, 1], [-13, -1]]) {
          grid.set(bx, 10, zWall + zSign, PART_B, P.bitterBambooAged);
          grid.set(bx, 11, zWall + zSign, PART_B, P.bitterBambooCulm);
          grid.fillBox(bx, 12, zWall + zSign, bx, 13, zWall + zSign * 2, PART_B, P.purpleBambooDark);
        }
      }
      for (const bz of [-11, -5, 1, 7]) {
        grid.set(-17, 10, bz, PART_B, P.bitterBambooAged);
        grid.set(-17, 11, bz, PART_B, P.bitterBambooCulm);
        grid.fillBox(-18, 12, bz, -17, 13, bz, PART_B, P.purpleBambooDark);
      }

      // Jettied cantilevered upper bitter-bamboo gallery (ix = -18..17, iz = -14..14, iy = 13..24)
      grid.fillBox(-18, 13, -14, 17, 13, 14, PART_B, P.purpleBambooDark);
      for (let iy = 14; iy <= 24; iy += 1) {
        for (let ix = -18; ix <= 17; ix += 1) {
          for (const iz of [14, -14]) {
            let hex = P.plasterLimeWarm;
            if (iy === 14 || iy === 17 || iy === 24 || ((ix + 18) % 4) === 0) {
              hex = (iy === 14 || iy === 24) ? P.purpleBambooDark : P.bitterBambooAged;
            } else if (iy <= 16) {
              hex = ((ix + iy) & 1) === 0 ? P.bitterBambooCulm : P.bitterBambooAged;
            }
            grid.set(ix, iy, iz, PART_B, hex);
          }
        }
        for (let iz = -13; iz <= 13; iz += 1) {
          for (const ix of [-18, 17]) {
            let hex = P.plasterLimeWarm;
            if (iy === 14 || iy === 17 || iy === 24 || ((iz + 14) % 4) === 0) {
              hex = (iy === 14 || iy === 24) ? P.purpleBambooDark : P.bitterBambooAged;
            } else if (iy <= 16) {
              hex = ((iz + iy) & 1) === 0 ? P.bitterBambooCulm : P.bitterBambooAged;
            }
            grid.set(ix, iy, iz, PART_B, hex);
          }
        }
      }
      grid.carveBox(17, 14, -5, 17, 21, -3);

      // L4: Recessed bamboo-lattice apothecary windows + herb-drying louvers + blooming ghost-orchid window boxes
      for (const [wx, wy, zWall, zOut, zIn] of [
        [-12, 5, 12, 13, 11],
        [8, 5, 12, 13, 11],
        [-11, 5, -13, -14, -12],
        [7, 5, -13, -14, -12],
        [-13, 18, 14, 15, 13],
        [-3, 18, 14, 15, 13],
        [7, 18, 14, 15, 13],
        [-10, 18, -14, -15, -13],
        [6, 18, -14, -15, -13],
      ]) {
        grid.carveBox(wx, wy, zWall, wx + 3, wy + 3, zWall);
        grid.fillBox(wx, wy - 1, Math.min(zWall, zIn), wx + 3, wy - 1, Math.max(zWall, zIn), PART_B, P.bitterBambooAged);
        grid.fillBox(wx, wy, zIn, wx + 3, wy + 3, zIn, PART_C, P.lanternWarmAmber);
        // Bamboo lattice crossbars & herb-drying top louver hood
        grid.fillBox(wx + 1, wy, zWall, wx + 1, wy + 3, zWall, PART_B, P.bitterBambooAged);
        grid.fillBox(wx, wy + 2, zWall, wx + 3, wy + 2, zWall, PART_B, P.bitterBambooAged);
        grid.fillBox(wx - 1, wy + 4, zWall, wx + 4, wy + 4, zOut, PART_B, P.reedThatchRoof);
        // Projecting bamboo window box with Mistfen white ghost orchids & indigo foliage
        grid.fillBox(wx - 1, wy - 1, zOut, wx + 4, wy - 1, zOut, PART_B, P.purpleBambooDark);
        for (let ox = wx; ox <= wx + 3; ox += 1) {
          grid.set(ox, wy, zOut, PART_C, (ox & 1) === 0 ? P.ghostOrchidWhite : P.swampMossGreen);
        }
      }

      // L8: Hanging vine-draped gourd paper lanterns suspended from jettied corners & front awning
      for (const [lx, ly, lz] of [
        [-7, 13, 15],
        [7, 13, 15],
        [-18, 24, 15],
        [17, 24, 15],
      ]) {
        const anchorZ = lz - 1;
        grid.fillBox(lx, ly, anchorZ, lx, ly, lz, PART_B, P.purpleBambooDark);
        grid.set(lx, ly - 1, lz, PART_C, P.swampMossGreen);
        grid.fillBox(lx, ly - 3, lz, lx, ly - 2, lz, PART_C, P.lanternWarmAmber);
        grid.set(lx, ly - 4, lz, PART_C, P.cinnabarCordRed);
      }

      // L9: Climbing pothos & swamp-moss vines ascending bluestone stilts and bamboo corner posts
      grid.fillBox(-17, 0, 12, -17, 12, 13, PART_C, P.swampMossGreen);
      grid.set(-17, 7, 13, PART_C, P.ghostOrchidWhite);
      grid.fillBox(15, 0, 13, 15, 11, 13, PART_C, P.bitterBambooCulm);
      grid.set(15, 8, 13, PART_C, P.ghostOrchidWhite);

      // L10: Wall-adjacent bluestone-brick indigo dye vat, woven herb baskets & bamboo cloth-drying rack (clear of ix=-3..3!)
      // Bluestone-brick indigo vat on front-left plinth apron (ix = -14..-10, iz = 13..14)
      grid.fillBox(-14, 0, 13, -10, 2, 14, PART_A, P.mossyBluestoneDark);
      grid.fillBox(-13, 2, 13, -11, 2, 14, PART_C, P.indigoDyeDeep);
      // Woven herb baskets heaped with turmeric & madder roots (ix = -8..-6, iz = 13..14)
      grid.fillBox(-8, 0, 13, -6, 1, 14, PART_B, P.reedThatchRoof);
      grid.set(-8, 2, 13, PART_C, P.turmericOchreDye);
      grid.set(-6, 2, 14, PART_C, P.madderSafflowerDye);
      // Bitter-bamboo cloth-drying rack on front-right plinth apron (ix = 7..13, iz = 13..14)
      grid.fillBox(7, 0, 14, 7, 5, 14, PART_B, P.bitterBambooCulm);
      grid.fillBox(13, 0, 14, 13, 5, 14, PART_B, P.bitterBambooCulm);
      grid.fillBox(7, 5, 13, 13, 5, 14, PART_B, P.bitterBambooAged);
      grid.fillBox(8, 2, 14, 9, 4, 14, PART_C, P.indigoDyeMid);
      grid.fillBox(11, 2, 14, 12, 4, 14, PART_C, P.batikWaxCream);

      // L6: Detachable (PART_ROOF) multi-layer variegated cattail-thatch deep eaves & exposed bamboo rafter tails (iy = 24..31)
      for (let rz = -16; rz <= 16; rz += 2) {
        grid.set(-20, 24, rz, PART_ROOF, P.bitterBambooCulm);
        grid.set(19, 24, rz, PART_ROOF, P.bitterBambooCulm);
      }
      for (let r = 0; r < 7; r += 1) {
        const iy = 25 + r;
        const xl = -20 + r * 3;
        const xr = 19 - r * 3;
        if (xl > xr) break;
        if (r >= 5 || xr - xl <= 4) {
          grid.fillBox(xl, iy, -16, xr, iy, 16, PART_ROOF, r === 6 ? P.purpleBambooDark : P.stackedTileBrown);
        } else {
          grid.fillBox(xl, iy, -16, xl + 3, iy, 16, PART_ROOF, P.reedThatchRoof);
          grid.fillBox(xr - 3, iy, -16, xr, iy, 16, PART_ROOF, P.reedThatchRoof);
          for (let iz = -16; iz <= 16; iz += 1) {
            const thatchCol =
              iz === -16 || iz === 16
                ? P.purpleBambooDark
                : (((iz >> 1) + r) % 3 === 0)
                  ? P.stackedTileBrown
                  : (((iz >> 1) + r) % 3 === 1)
                    ? P.reedThatchRoof
                    : P.bitterBambooAged;
            for (let tx = xl; tx <= xl + 3; tx += 1) grid.set(tx, iy, iz, PART_ROOF, thatchCol);
            for (let tx = xr - 3; tx <= xr; tx += 1) grid.set(tx, iy, iz, PART_ROOF, thatchCol);
          }
          const gx0 = Math.max(-18, xl + 2);
          const gx1 = Math.min(17, xr - 2);
          if (gx1 >= gx0) {
            grid.fillBox(gx0, iy, 14, gx1, iy, 14, PART_B, (r & 1) === 0 ? P.plasterLimeWarm : P.bitterBambooAged);
            grid.fillBox(gx0, iy, -14, gx1, iy, -14, PART_B, (r & 1) === 0 ? P.plasterLimeWarm : P.bitterBambooAged);
          }
        }
      }
      break;
    }

    case 'indigo_dyeworks_pavilion': {
      // L1: Mossy bluestone damp-proof stilted piers & twin compound terraces (-19..18, -14..14)
      grid.fillBox(-19, BUILDING_FOUNDATION_MIN_IY, -14, 7, -5, 13, PART_A, P.mossyBluestoneDark);
      grid.fillBox(-18, -4, -13, 7, -1, 13, PART_A, P.mossyBluestoneLight);
      grid.fillBox(8, BUILDING_FOUNDATION_MIN_IY, -12, 18, -5, 12, PART_A, P.mossyBluestoneDark);
      grid.fillBox(8, -4, -12, 18, -1, 12, PART_A, P.swampMossGreen);
      for (const [bx, bz] of [[-20, -14], [-11, -15], [-2, -15], [6, -15], [-20, 12], [17, -12], [17, 11]]) {
        grid.fillBox(bx, BUILDING_FOUNDATION_MIN_IY, bz, bx + 1, 0, bz + 1, PART_A, P.mossyBluestoneDark);
        grid.fillBox(bx, -3, bz, bx + 1, -2, bz + 1, PART_A, P.swampMossGreen);
      }
      // Front entrance step apron for 1.75m portal (ix = -8..-2)
      grid.fillBox(-9, BUILDING_FOUNDATION_MIN_IY, 13, -1, -1, 14, PART_A, P.mossyBluestoneLight);

      // Interior bluestone & bamboo floor in main hall
      for (let iz = -12; iz <= 11; iz += 1) {
        for (let ix = -17; ix <= 6; ix += 1) {
          const tile = ((ix >> 2) + (iz >> 2)) & 1;
          grid.set(ix, -1, iz, PART_B, tile === 0 ? P.mossyBluestoneLight : P.bitterBambooAged);
        }
      }

      // L2 & L3: Main dyeworks walls (iy = 0..14) with bluestone curb, woven bamboo-splint wainscoting & bamboo stiles
      for (let iy = 0; iy <= 14; iy += 1) {
        for (let ix = -18; ix <= 7; ix += 1) {
          for (const iz of [12, -13]) {
            let hex = P.plasterLimeWarm;
            let part = PART_A;
            if (iy <= 1) {
              hex = ((ix >> 1) & 1) === 0 ? P.mossyBluestoneLight : P.mossyBluestoneDark;
            } else if (iy <= 4) {
              part = PART_B;
              hex = ((ix + iy) & 1) === 0 ? P.bitterBambooCulm : P.bitterBambooAged;
            } else if (iy === 5 || iy === 10 || iy === 14 || ((ix + 18) % 5) === 0) {
              part = PART_B;
              hex = iy === 14 ? P.purpleBambooDark : P.bitterBambooAged;
            }
            grid.set(ix, iy, iz, part, hex);
          }
        }
        for (let iz = -12; iz <= 11; iz += 1) {
          for (const ix of [-18, 7]) {
            let hex = P.plasterLimeWarm;
            let part = PART_A;
            if (iy <= 1) {
              hex = ((iz >> 1) & 1) === 0 ? P.mossyBluestoneLight : P.mossyBluestoneDark;
            } else if (iy <= 4) {
              part = PART_B;
              hex = ((iz + iy) & 1) === 0 ? P.bitterBambooCulm : P.bitterBambooAged;
            } else if (iy === 5 || iy === 10 || iy === 14 || ((iz + 13) % 5) === 0) {
              part = PART_B;
              hex = iy === 14 ? P.purpleBambooDark : P.bitterBambooAged;
            }
            grid.set(ix, iy, iz, part, hex);
          }
        }
      }

      // L5: Unobstructed 1.75m (7 voxels: ix = -8..-2) front entrance + cantilevered bamboo rain awning + L7 wooden plaque
      grid.carveBox(-8, 0, 12, -2, 9, 13);
      grid.fillBox(-9, 0, 12, -9, 11, 13, PART_B, P.purpleBambooDark);
      grid.fillBox(-1, 0, 12, -1, 11, 13, PART_B, P.purpleBambooDark);
      grid.fillBox(-9, 10, 12, -1, 10, 13, PART_B, P.bitterBambooAged);
      grid.fillBox(-10, 11, 13, 0, 11, 15, PART_B, P.reedThatchRoof);
      grid.fillBox(-9, 12, 13, -1, 12, 14, PART_B, P.stackedTileBrown);
      grid.fillBox(-7, 10, 14, -3, 10, 14, PART_C, P.purpleBambooDark);
      grid.fillBox(-6, 10, 14, -4, 10, 14, PART_C, P.indigoDyeMid);
      grid.set(-7, 10, 14, PART_C, P.cinnabarCordRed);
      grid.set(-3, 10, 14, PART_C, P.cinnabarCordRed);

      // Side doorway connecting main dyeworks into east drying lean-to yard (7 voxels = 1.75m wide!)
      grid.carveBox(7, 0, -3, 7, 8, 3);

      // Built-in indoor indigo & madder boiling vats + bluestone steam chimney flue
      grid.fillBox(-16, 0, -10, -11, 3, -5, PART_A, P.mossyBluestoneDark);
      grid.fillBox(-15, 3, -9, -12, 3, -6, PART_C, P.indigoDyeDeep);
      grid.fillBox(-17, 0, -12, -15, 21, -10, PART_A, P.mossyBluestoneLight);
      grid.fillBox(-18, 20, -13, -14, 21, -9, PART_B, P.stackedTileBrown);

      // L4: Recessed bamboo-lattice windows + steam-vent louvers + blooming ghost-orchid flower boxes
      for (const [wx, wy, zWall, zOut, zIn] of [
        [-15, 6, 12, 13, 11],
        [1, 6, 12, 13, 11],
        [-13, 6, -13, -14, -12],
        [-5, 6, -13, -14, -12],
        [2, 6, -13, -14, -12],
      ]) {
        grid.carveBox(wx, wy, zWall, wx + 2, wy + 3, zWall);
        grid.fillBox(wx, wy - 1, Math.min(zWall, zIn), wx + 2, wy - 1, Math.max(zWall, zIn), PART_B, P.bitterBambooAged);
        grid.fillBox(wx, wy, zIn, wx + 2, wy + 3, zIn, PART_C, P.lanternWarmAmber);
        grid.fillBox(wx + 1, wy, zWall, wx + 1, wy + 3, zWall, PART_B, P.bitterBambooAged);
        grid.fillBox(wx - 1, wy + 4, zWall, wx + 3, wy + 4, zOut, PART_B, P.reedThatchRoof);
        grid.fillBox(wx - 1, wy - 1, zOut, wx + 3, wy - 1, zOut, PART_B, P.purpleBambooDark);
        grid.set(wx, wy, zOut, PART_C, P.ghostOrchidWhite);
        grid.set(wx + 1, wy, zOut, PART_C, P.swampMossGreen);
        grid.set(wx + 2, wy, zOut, PART_C, P.ghostOrchidWhite);
      }
      for (const wz of [-8, 3]) {
        grid.carveBox(-18, 6, wz, -18, 9, wz + 2);
        grid.fillBox(-18, 5, wz, -17, 5, wz + 2, PART_B, P.bitterBambooAged);
        grid.fillBox(-17, 6, wz, -17, 9, wz + 2, PART_C, P.lanternWarmAmber);
        grid.set(-18, 7, wz + 1, PART_B, P.bitterBambooAged);
        grid.fillBox(-19, 5, wz - 1, -19, 5, wz + 3, PART_B, P.purpleBambooDark);
        grid.set(-19, 6, wz, PART_C, P.ghostOrchidWhite);
        grid.set(-19, 6, wz + 1, PART_C, P.swampMossGreen);
      }

      // L2: East lean-to drying shed double-tier bitter-bamboo mortised trusses & diagonal knee braces
      for (const pz of [-10, -3, 4, 10]) {
        grid.fillBox(17, 0, pz, 18, 9, pz + 1, PART_B, P.bitterBambooCulm);
        grid.fillBox(16, 7, pz, 16, 8, pz + 1, PART_B, P.bitterBambooAged);
        grid.fillBox(8, 11, pz, 17, 11, pz, PART_B, P.purpleBambooDark);
      }
      grid.fillBox(17, 8, -11, 18, 8, 11, PART_B, P.purpleBambooDark);

      // Hanging indigo, madder, batik-cream & turmeric dyed cloth banners suspended from drying roof beams
      grid.fillBox(10, 3, -8, 10, 11, -3, PART_C, P.indigoDyeDeep);
      grid.fillBox(12, 4, -2, 12, 10, 3, PART_C, P.batikWaxCream);
      grid.fillBox(14, 3, 4, 14, 10, 9, PART_C, P.madderSafflowerDye);
      grid.fillBox(15, 3, -9, 15, 9, -4, PART_C, P.turmericOchreDye);

      // L8: Hanging vine-draped gourd paper lanterns anchored into front wall (iz=12) & drying roof (iz=12)
      for (const [lx, ly, lz, zAnchor] of [
        [-10, 11, 14, 12],
        [0, 11, 14, 12],
        [18, 9, 13, 12],
      ]) {
        grid.fillBox(lx, ly, zAnchor, lx, ly, lz, PART_B, P.purpleBambooDark);
        grid.set(lx, ly - 1, lz, PART_C, P.swampMossGreen);
        grid.fillBox(lx, ly - 3, lz, lx, ly - 2, lz, PART_C, P.lanternWarmAmber);
        grid.set(lx, ly - 4, lz, PART_C, P.cinnabarCordRed);
      }

      // L9: Climbing pothos & swamp-moss vines ascending dyeworks wall corner & lean-to posts
      grid.fillBox(-19, 0, 11, -19, 12, 12, PART_C, P.swampMossGreen);
      grid.set(-19, 8, 12, PART_C, P.ghostOrchidWhite);
      grid.fillBox(18, 0, 10, 18, 8, 11, PART_C, P.bitterBambooCulm);

      // L10: Wall-adjacent bluestone-brick exterior indigo dye vats, herb baskets & freestanding bamboo drying rack
      // Twin bluestone-brick dye vats beside front-right wall (ix = 1..6, iz = 13..14, clear of ix=-8..-2 doorway!)
      grid.fillBox(1, 0, 13, 6, 2, 14, PART_A, P.mossyBluestoneLight);
      grid.fillBox(2, 2, 13, 3, 2, 14, PART_C, P.indigoDyeDeep);
      grid.fillBox(4, 2, 13, 5, 2, 14, PART_C, P.madderSafflowerDye);
      // Woven herb baskets beside left wall (ix = -16..-13, iz = 13..14)
      grid.fillBox(-16, 0, 13, -13, 1, 14, PART_B, P.reedThatchRoof);
      grid.set(-15, 2, 13, PART_C, P.turmericOchreDye);
      grid.set(-14, 2, 14, PART_C, P.indigoDyeMid);
      // Freestanding bamboo cloth-drying rack in East yard apron (ix = 9..15, iz = 11..12)
      grid.fillBox(9, 0, 12, 9, 5, 12, PART_B, P.bitterBambooCulm);
      grid.fillBox(15, 0, 12, 15, 5, 12, PART_B, P.bitterBambooCulm);
      grid.fillBox(9, 5, 11, 15, 5, 12, PART_B, P.bitterBambooAged);
      grid.fillBox(11, 2, 12, 13, 4, 12, PART_C, P.indigoDyeMid);

      // L6: Detachable (PART_ROOF) variegated cattail-thatch main gable roof + East lean-to roof + bamboo rafter tails
      for (let rz = -14; rz <= 13; rz += 2) {
        grid.set(-20, 14, rz, PART_ROOF, P.bitterBambooCulm);
        grid.set(19, 8, Math.max(-13, Math.min(12, rz)), PART_ROOF, P.bitterBambooCulm);
      }
      grid.fillBox(7, 12, -13, 11, 12, 12, PART_ROOF, P.reedThatchRoof);
      grid.fillBox(10, 11, -13, 14, 11, 12, PART_ROOF, P.stackedTileBrown);
      grid.fillBox(13, 10, -13, 17, 10, 12, PART_ROOF, P.reedThatchRoof);
      grid.fillBox(16, 9, -13, 19, 9, 12, PART_ROOF, P.stackedTileBrown);

      for (let r = 0; r < 6; r += 1) {
        const iy = 15 + r;
        const xl = -20 + r * 3;
        const xr = 8 - r * 3;
        if (xl > xr) break;
        if (r >= 4 || xr - xl <= 4) {
          grid.fillBox(xl, iy, -15, xr, iy, 14, PART_ROOF, P.stackedTileBrown);
        } else {
          grid.fillBox(xl, iy, -15, xl + 3, iy, 14, PART_ROOF, P.reedThatchRoof);
          grid.fillBox(xr - 3, iy, -15, xr, iy, 14, PART_ROOF, P.reedThatchRoof);
          for (let iz = -15; iz <= 14; iz += 1) {
            const thatchCol =
              iz === -15 || iz === 14
                ? P.purpleBambooDark
                : (((iz >> 1) + r) % 3 === 0)
                  ? P.stackedTileBrown
                  : (((iz >> 1) + r) % 3 === 1)
                    ? P.reedThatchRoof
                    : P.bitterBambooAged;
            for (let tx = xl; tx <= xl + 3; tx += 1) grid.set(tx, iy, iz, PART_ROOF, thatchCol);
            for (let tx = xr - 3; tx <= xr; tx += 1) grid.set(tx, iy, iz, PART_ROOF, thatchCol);
          }
          const gx0 = Math.max(-18, xl + 2);
          const gx1 = Math.min(7, xr - 2);
          if (gx1 >= gx0) {
            grid.fillBox(gx0, iy, 12, gx1, iy, 12, PART_A, P.plasterLimeWarm);
            grid.fillBox(gx0, iy, -13, gx1, iy, -13, PART_A, P.plasterLimeWarm);
          }
        }
      }
      break;
    }

    case 'dye_vat_workbench': {
      // Twin bluestone brick indigo/madder dye vats + bitter-bamboo wringing roller rack
      grid.fillBox(-13, 0, -11, 12, 2, 10, PART_A, P.mossyBluestoneDark);
      // Left indigo vat & right madder-turmeric vat
      grid.fillBox(-12, 3, -9, -2, 13, 8, PART_A, P.mossyBluestoneLight);
      grid.carveBox(-10, 6, -7, -4, 13, 6);
      grid.fillBox(-10, 6, -7, -4, 11, 6, PART_B, P.indigoDyeDeep);

      grid.fillBox(1, 3, -9, 11, 13, 8, PART_A, P.mossyBluestoneLight);
      grid.carveBox(3, 6, -7, 9, 13, 6);
      grid.fillBox(3, 6, -7, 9, 11, 6, PART_B, P.madderSafflowerDye);

      // Bitter-bamboo wringing posts, crossbar, and draped batik cloth
      grid.fillBox(-12, 14, -1, -11, 24, 0, PART_B, P.bitterBambooCulm);
      grid.fillBox(10, 14, -1, 11, 24, 0, PART_B, P.bitterBambooCulm);
      grid.fillBox(-12, 22, -1, 11, 23, 0, PART_B, P.bitterBambooAged);
      grid.fillBox(-8, 14, 0, -5, 22, 1, PART_B, P.indigoDyeMid);
      grid.fillBox(4, 15, 0, 7, 22, 1, PART_B, P.batikWaxCream);
      break;
    }

    case 'bamboo_censer_screen': {
      // Twin-panel bitter-bamboo folding screen + reed weave core + hanging mugwort lantern
      grid.fillBox(-12, 0, -3, -9, 1, 2, PART_A, P.mossyBluestoneDark);
      grid.fillBox(-2, 0, -3, 1, 1, 2, PART_A, P.mossyBluestoneDark);
      grid.fillBox(8, 0, -3, 11, 1, 2, PART_A, P.mossyBluestoneDark);

      // Vertical bamboo stiles
      grid.fillBox(-11, 2, -1, -10, 31, 0, PART_B, P.bitterBambooCulm);
      grid.fillBox(-1, 2, -1, 0, 32, 0, PART_B, P.bitterBambooCulm);
      grid.fillBox(9, 2, -1, 10, 33, 0, PART_B, P.bitterBambooCulm);
      // Top & bottom bamboo rails + woven reed screen infill
      grid.fillBox(-11, 4, -1, 10, 5, 0, PART_B, P.bitterBambooAged);
      grid.fillBox(-11, 29, -1, 10, 30, 0, PART_B, P.bitterBambooAged);
      grid.fillBox(-9, 6, 0, -2, 28, 0, PART_B, P.reedThatchRoof);
      grid.fillBox(1, 6, -1, 8, 28, -1, PART_B, P.reedThatchRoof);

      // Cantilever lantern arm + glowing mugwort herbal censer lantern
      grid.fillBox(9, 32, 0, 10, 33, 4, PART_B, P.bitterBambooAged);
      grid.fillBox(9, 26, 3, 10, 31, 4, PART_A, P.lanternWarmAmber);
      grid.fillBox(8, 30, 2, 11, 31, 5, PART_A, P.stackedTileBrown);
      break;
    }

    case 'indigo_batik_robe': {
      // Mannequin-grounded wide-sleeve indigo batik herbalist robe
      grid.fillBox(-5, 0, -3, 4, 2, 2, PART_A, P.batikWaxCream);
      grid.fillBox(-5, 3, -3, 4, 23, 2, PART_A, P.indigoDyeDeep);
      // Cross-collar batik wax trim & herbal sash belt
      grid.fillBox(-6, 11, -3, 5, 13, 3, PART_B, P.bitterBambooCulm);
      grid.fillBox(-2, 14, 2, 1, 23, 3, PART_B, P.batikWaxCream);
      // Wide herbalist sleeves grounded smoothly onto torso shoulders
      grid.fillBox(-10, 9, -2, -6, 22, 1, PART_A, P.indigoDyeMid);
      grid.fillBox(-10, 7, -2, -6, 8, 1, PART_B, P.batikWaxCream);
      grid.fillBox(5, 9, -2, 9, 22, 1, PART_A, P.indigoDyeMid);
      grid.fillBox(5, 7, -2, 9, 8, 1, PART_B, P.batikWaxCream);
      // Neck collar
      grid.fillBox(-3, 24, -2, 2, 26, 1, PART_B, P.batikWaxCream);
      break;
    }

    case 'reed_rain_cape': {
      // Tiered woven sedge-reed & bitter-bamboo shoulder rain cape on bamboo stand
      grid.fillBox(-4, 0, -3, 3, 1, 2, PART_B, P.bitterBambooAged);
      grid.fillBox(-1, 2, -1, 0, 12, 0, PART_B, P.bitterBambooCulm);
      // Lower, middle, and upper overlapping thatched reed tiers
      grid.fillBox(-8, 6, -4, 7, 13, 3, PART_A, P.reedThatchRoof);
      grid.carveBox(-5, 6, 1, 4, 13, 3);
      grid.fillBox(-9, 13, -5, 8, 20, 4, PART_A, P.stackedTileBrown);
      grid.carveBox(-5, 13, 2, 4, 19, 4);
      grid.fillBox(-10, 20, -4, 9, 25, 3, PART_A, P.reedThatchRoof);
      // Woven bitter-bamboo neck yoke & cinnabar tie cord
      grid.fillBox(-5, 25, -3, 4, 28, 2, PART_B, P.bitterBambooCulm);
      grid.fillBox(-2, 24, 3, 1, 26, 3, PART_B, P.cinnabarCordRed);
      break;
    }

    case 'bamboo_herb_sickle_staff': {
      // Tall bitter-bamboo polearm haft with nodal rings, curved stepped bronze sickle blade & herb pouch
      grid.fillBox(-2, 0, -2, 1, 1, 1, PART_B, P.bronzeSickleBlade);
      grid.fillBox(-1, 2, -1, 0, 66, 0, PART_A, P.bitterBambooCulm);
      for (const ny of [14, 28, 42, 56]) {
        grid.fillBox(-2, ny, -1, 1, ny + 1, 0, PART_A, P.bitterBambooAged);
      }
      // Bronze ferrule & stepped crescent herb-harvesting sickle blade
      grid.fillBox(-2, 65, -1, 1, 68, 0, PART_B, P.bronzeSickleBlade);
      grid.fillBox(0, 68, -1, 3, 71, 0, PART_B, P.bronzeSickleBlade);
      grid.fillBox(2, 71, -1, 4, 73, 0, PART_B, P.bronzeSickleBlade);
      grid.fillBox(-4, 71, -1, 2, 73, 0, PART_B, P.bronzeSickleBlade);
      grid.fillBox(-5, 68, -1, -3, 71, 0, PART_B, P.bronzeSickleBlade);
      // Hanging cinnabar snake-ward herb pouch below ferrule
      grid.fillBox(1, 61, -1, 2, 65, 0, PART_B, P.cinnabarCordRed);
      break;
    }

    case 'gourd_hulusi_flute': {
      // Three purple-bamboo pipes (center melody pipe + twin drone pipes) rising into golden gourd wind-chest
      grid.fillBox(-1, 0, -1, 0, 17, 0, PART_A, P.purpleBambooDark);
      grid.fillBox(-3, 4, -1, -2, 17, 0, PART_A, P.purpleBambooDark);
      grid.fillBox(1, 5, -1, 2, 17, 0, PART_A, P.purpleBambooDark);
      // Bamboo lashing cross-tie connecting all 3 pipes
      grid.fillBox(-3, 9, -1, 2, 10, 0, PART_B, P.cinnabarCordRed);
      grid.fillBox(-3, 15, -1, 2, 16, 0, PART_B, P.bronzeSickleBlade);
      // Stepped golden gourd resonator chamber + curved mouthpiece
      grid.fillBox(-3, 17, -2, 2, 21, 1, PART_B, P.turmericOchreDye);
      grid.fillBox(-2, 21, -1, 1, 24, 0, PART_B, P.turmericOchreDye);
      grid.fillBox(-1, 24, -1, 0, 26, 0, PART_B, P.bronzeSickleBlade);
      break;
    }

    case 'black_pottery_turtle_broth': {
      // Single-material (PART_A, 1 draw call) black-pottery casserole simmering golden herbal turtle broth
      grid.fillBox(-4, 0, -4, 3, 1, 3, PART_A, P.bitterBambooAged);
      grid.fillBox(-5, 2, -5, 4, 9, 4, PART_A, P.blackPotteryClay);
      grid.fillBox(-6, 4, -6, 5, 8, 5, PART_A, P.blackPotteryClay);
      // Twin pottery lug handles
      grid.fillBox(-7, 7, -1, -6, 8, 0, PART_A, P.blackPotteryClay);
      grid.fillBox(5, 7, -1, 6, 8, 0, PART_A, P.blackPotteryClay);
      // Hollow pot rim filled with amber herbal broth, white Poria slices, ginseng & red wolfberries
      grid.carveBox(-4, 8, -4, 3, 9, 3);
      grid.fillBox(-4, 8, -4, 3, 8, 3, PART_A, P.herbalBrothAmber);
      grid.fillBox(-2, 9, -2, 0, 9, 0, PART_A, P.mossyBluestoneLight);
      grid.fillBox(1, 9, 0, 2, 9, 2, PART_A, P.glutinousRiceWhite);
      grid.set(-2, 9, 2, PART_A, P.cinnabarCordRed);
      grid.set(0, 9, -3, PART_A, P.cinnabarCordRed);
      break;
    }

    case 'bamboo_tube_lotus_rice': {
      // Single-material (PART_A, 1 draw call) split green bitter-bamboo tube filled with lotus-leaf medicinal rice
      grid.fillBox(-7, 0, -3, -5, 1, 2, PART_A, P.bitterBambooAged);
      grid.fillBox(4, 0, -3, 6, 1, 2, PART_A, P.bitterBambooAged);
      // Horizontal green bamboo culm body with end node diaphragms
      grid.fillBox(-8, 2, -3, 7, 6, 2, PART_A, P.bitterBambooCulm);
      grid.fillBox(-9, 2, -4, -8, 7, 3, PART_A, P.bitterBambooAged);
      grid.fillBox(7, 2, -4, 8, 7, 3, PART_A, P.bitterBambooAged);
      // Lotus leaf lining & steamed eight-treasure glutinous rice mound with jujubes
      grid.fillBox(-7, 6, -3, 6, 7, 2, PART_A, P.swampMossGreen);
      grid.fillBox(-6, 7, -2, 5, 8, 1, PART_A, P.glutinousRiceWhite);
      grid.set(-3, 9, 0, PART_A, P.cinnabarCordRed);
      grid.set(1, 9, -1, PART_A, P.turmericOchreDye);
      grid.set(3, 9, 0, PART_A, P.cinnabarCordRed);
      break;
    }

    case 'ghost_orchid_indigo_flora': {
      // Single-material (PART_A, 1 draw call, instanced: true) mossy bog rock + indigo bush + white ghost orchids
      grid.fillBox(-6, 0, -6, 5, 2, 5, PART_A, P.mossyBluestoneDark);
      grid.fillBox(-5, 2, -5, 4, 3, 4, PART_A, P.swampMossGreen);
      // Symbiotic dark-indigo leafy shrub clumps
      grid.fillBox(-7, 3, -3, -2, 8, 2, PART_A, P.indigoDyeDeep);
      grid.fillBox(1, 3, -5, 6, 9, 0, PART_A, P.indigoDyeMid);
      grid.fillBox(-3, 3, 1, 3, 7, 6, PART_A, P.swampMossGreen);
      // Arching bitter-green orchid stems & pure white multi-petal ghost orchid blossoms
      grid.fillBox(-1, 3, -1, 0, 15, 0, PART_A, P.bitterBambooCulm);
      grid.fillBox(-3, 13, -1, 2, 16, 1, PART_A, P.ghostOrchidWhite);
      grid.fillBox(-1, 15, -3, 0, 18, 2, PART_A, P.ghostOrchidWhite);
      grid.set(0, 15, 1, PART_A, P.lanternWarmAmber);

      grid.fillBox(3, 8, -2, 4, 13, -1, PART_A, P.bitterBambooCulm);
      grid.fillBox(2, 12, -3, 5, 14, 0, PART_A, P.ghostOrchidWhite);
      break;
    }

    case 'celadon_bezoar_gourd':
    default: {
      // Rank-A Celadon-jade double-bulb medicine gourd with cinnabar cord & gold stopper (supports unappraised dust state)
      const isAppraised =
        options.isAppraised !== undefined ? Boolean(options.isAppraised) : true;
      const bodyLower = isAppraised
        ? P.celadonJadeDeep
        : blendHex(P.celadonJadeDeep, 0x6f736c, 0.72);
      const bodyUpper = isAppraised
        ? P.celadonJadeLight
        : blendHex(P.celadonJadeLight, 0x586354, 0.72);
      const cordHex = isAppraised
        ? P.cinnabarCordRed
        : blendHex(P.cinnabarCordRed, 0x615a56, 0.7);
      const stopperHex = isAppraised
        ? P.lanternWarmAmber
        : blendHex(P.lanternWarmAmber, 0x696863, 0.74);

      // Carved darkwood base stand
      grid.fillBox(-3, 0, -3, 2, 1, 2, PART_A, P.stackedTileBrown);
      // Lower wide celadon bulb (stepped octagonal)
      grid.fillBox(-3, 2, -3, 2, 7, 2, PART_B, bodyUpper);
      grid.fillBox(-4, 3, -2, 3, 6, 1, PART_B, bodyLower);
      grid.fillBox(-2, 3, -4, 1, 6, 3, PART_B, bodyLower);
      // Cinnabar-red waist cord constriction
      grid.fillBox(-2, 7, -2, 1, 8, 1, PART_A, cordHex);
      grid.fillBox(2, 6, -1, 3, 8, 0, PART_A, cordHex);
      // Upper gourd bulb + gold elixir stopper
      grid.fillBox(-2, 9, -2, 1, 12, 1, PART_B, bodyUpper);
      grid.fillBox(-3, 10, -1, 2, 11, 0, PART_B, bodyUpper);
      grid.fillBox(-1, 10, -3, 0, 11, 2, PART_B, bodyUpper);
      grid.fillBox(-1, 13, -1, 0, 15, 0, PART_B, stopperHex);

      if (!isAppraised) {
        grid.fillBox(-3, 0, -1, -2, 2, 0, PART_A, P.swampMossGreen);
      }
      break;
    }
  }

  return { grid, env };
}

/**
 * Strict 6-neighborhood BFS seeded at `grid.minY` (either -2.4m foundation base or y = 0 ground plane).
 */
export function verifyMistfenZeroFloatingVoxels6N(grid) {
  const totalCells = grid.parts.length;
  let totalOccupied = 0;
  for (let i = 0; i < totalCells; i += 1) {
    if (grid.parts[i] !== 0) totalOccupied += 1;
  }
  if (totalOccupied === 0) {
    return {
      totalVoxels: 0,
      groundedVoxels: 0,
      floatingVoxelCount: 0,
      zeroFloatingVoxelsVerified: true,
    };
  }

  const visited = new Uint8Array(totalCells);
  const queue = new Int32Array(totalOccupied);
  let head = 0;
  let tail = 0;

  const seedY = grid.minY;
  for (let iz = grid.minZ; iz <= grid.maxZ; iz += 1) {
    for (let ix = grid.minX; ix <= grid.maxX; ix += 1) {
      const idx = grid.index(ix, seedY, iz);
      if (grid.parts[idx] !== 0 && visited[idx] === 0) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    }
  }

  const sx = grid.sizeX;
  const sz = grid.sizeZ;
  const slab = sx * sz;

  while (head < tail) {
    const curr = queue[head++];
    const rem = curr % slab;
    const iy = Math.floor(curr / slab) + grid.minY;
    const iz = Math.floor(rem / sx) + grid.minZ;
    const ix = (rem % sx) + grid.minX;

    if (ix > grid.minX) {
      const n = curr - 1;
      if (grid.parts[n] !== 0 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (ix < grid.maxX) {
      const n = curr + 1;
      if (grid.parts[n] !== 0 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iz > grid.minZ) {
      const n = curr - sx;
      if (grid.parts[n] !== 0 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iz < grid.maxZ) {
      const n = curr + sx;
      if (grid.parts[n] !== 0 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iy > grid.minY) {
      const n = curr - slab;
      if (grid.parts[n] !== 0 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iy < grid.maxY) {
      const n = curr + slab;
      if (grid.parts[n] !== 0 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  const floatingVoxelCount = totalOccupied - tail;
  return {
    totalVoxels: totalOccupied,
    groundedVoxels: tail,
    floatingVoxelCount,
    zeroFloatingVoxelsVerified: floatingVoxelCount === 0,
  };
}

export function greedyMergeMistfenBoxes(grid, targetPart) {
  const consumed = new Uint8Array(grid.parts.length);
  const boxes = [];

  for (let iy = grid.minY; iy <= grid.maxY; iy += 1) {
    for (let iz = grid.minZ; iz <= grid.maxZ; iz += 1) {
      for (let ix = grid.minX; ix <= grid.maxX; ix += 1) {
        const startIdx = grid.index(ix, iy, iz);
        if (consumed[startIdx] !== 0 || grid.parts[startIdx] !== targetPart) {
          continue;
        }
        const colorHex = grid.colors[startIdx];

        let ix1 = ix;
        while (ix1 + 1 <= grid.maxX) {
          const nextIdx = grid.index(ix1 + 1, iy, iz);
          if (
            consumed[nextIdx] !== 0 ||
            grid.parts[nextIdx] !== targetPart ||
            grid.colors[nextIdx] !== colorHex
          ) {
            break;
          }
          ix1 += 1;
        }

        let iz1 = iz;
        outerZ: while (iz1 + 1 <= grid.maxZ) {
          for (let tx = ix; tx <= ix1; tx += 1) {
            const nextIdx = grid.index(tx, iy, iz1 + 1);
            if (
              consumed[nextIdx] !== 0 ||
              grid.parts[nextIdx] !== targetPart ||
              grid.colors[nextIdx] !== colorHex
            ) {
              break outerZ;
            }
          }
          iz1 += 1;
        }

        let iy1 = iy;
        outerY: while (iy1 + 1 <= grid.maxY) {
          for (let tz = iz; tz <= iz1; tz += 1) {
            for (let tx = ix; tx <= ix1; tx += 1) {
              const nextIdx = grid.index(tx, iy1 + 1, tz);
              if (
                consumed[nextIdx] !== 0 ||
                grid.parts[nextIdx] !== targetPart ||
                grid.colors[nextIdx] !== colorHex
              ) {
                break outerY;
              }
            }
          }
          iy1 += 1;
        }

        for (let ty = iy; ty <= iy1; ty += 1) {
          for (let tz = iz; tz <= iz1; tz += 1) {
            for (let tx = ix; tx <= ix1; tx += 1) {
              consumed[grid.index(tx, ty, tz)] = 1;
            }
          }
        }

        boxes.push({
          ix0: ix,
          iy0: iy,
          iz0: iz,
          ix1,
          iy1,
          iz1,
          part: targetPart,
          colorHex,
        });
      }
    }
  }
  return boxes;
}

function isFaceOccluded(grid, box, dir) {
  const isRoof = box.part === PART_ROOF;
  const canOcclude = (np) => {
    if (np === 0) return false;
    if (!isRoof && np === PART_ROOF) return false;
    if (isRoof && np !== PART_ROOF) return false;
    return true;
  };

  if (dir === '+Y') {
    const ny = box.iy1 + 1;
    for (let tz = box.iz0; tz <= box.iz1; tz += 1) {
      for (let tx = box.ix0; tx <= box.ix1; tx += 1) {
        if (!canOcclude(grid.getPart(tx, ny, tz))) return false;
      }
    }
    return true;
  }
  if (dir === '-Y') {
    const ny = box.iy0 - 1;
    for (let tz = box.iz0; tz <= box.iz1; tz += 1) {
      for (let tx = box.ix0; tx <= box.ix1; tx += 1) {
        if (!canOcclude(grid.getPart(tx, ny, tz))) return false;
      }
    }
    return true;
  }
  if (dir === '+X') {
    const nx = box.ix1 + 1;
    for (let ty = box.iy0; ty <= box.iy1; ty += 1) {
      for (let tz = box.iz0; tz <= box.iz1; tz += 1) {
        if (!canOcclude(grid.getPart(nx, ty, tz))) return false;
      }
    }
    return true;
  }
  if (dir === '-X') {
    const nx = box.ix0 - 1;
    for (let ty = box.iy0; ty <= box.iy1; ty += 1) {
      for (let tz = box.iz0; tz <= box.iz1; tz += 1) {
        if (!canOcclude(grid.getPart(nx, ty, tz))) return false;
      }
    }
    return true;
  }
  if (dir === '+Z') {
    const nz = box.iz1 + 1;
    for (let ty = box.iy0; ty <= box.iy1; ty += 1) {
      for (let tx = box.ix0; tx <= box.ix1; tx += 1) {
        if (!canOcclude(grid.getPart(tx, ty, nz))) return false;
      }
    }
    return true;
  }
  if (dir === '-Z') {
    const nz = box.iz0 - 1;
    for (let ty = box.iy0; ty <= box.iy1; ty += 1) {
      for (let tx = box.ix0; tx <= box.ix1; tx += 1) {
        if (!canOcclude(grid.getPart(tx, ty, nz))) return false;
      }
    }
    return true;
  }
  return false;
}

function greedyMergeMistfenStructuralBoxes(grid, targetPart) {
  const consumed = new Uint8Array(grid.parts.length);
  const boxes = [];
  for (let iy = grid.minY; iy <= grid.maxY; iy += 1) {
    for (let iz = grid.minZ; iz <= grid.maxZ; iz += 1) {
      for (let ix = grid.minX; ix <= grid.maxX; ix += 1) {
        const startIdx = grid.index(ix, iy, iz);
        if (consumed[startIdx] !== 0 || grid.parts[startIdx] !== targetPart) continue;
        let ix1 = ix;
        while (ix1 + 1 <= grid.maxX) {
          const nIdx = grid.index(ix1 + 1, iy, iz);
          if (consumed[nIdx] !== 0 || grid.parts[nIdx] !== targetPart) break;
          ix1 += 1;
        }
        let iz1 = iz;
        outerZ: while (iz1 + 1 <= grid.maxZ) {
          for (let tx = ix; tx <= ix1; tx += 1) {
            const nIdx = grid.index(tx, iy, iz1 + 1);
            if (consumed[nIdx] !== 0 || grid.parts[nIdx] !== targetPart) break outerZ;
          }
          iz1 += 1;
        }
        let iy1 = iy;
        outerY: while (iy1 + 1 <= grid.maxY) {
          for (let tz = iz; tz <= iz1; tz += 1) {
            for (let tx = ix; tx <= ix1; tx += 1) {
              const nIdx = grid.index(tx, iy1 + 1, tz);
              if (consumed[nIdx] !== 0 || grid.parts[nIdx] !== targetPart) break outerY;
            }
          }
          iy1 += 1;
        }
        for (let ty = iy; ty <= iy1; ty += 1) {
          for (let tz = iz; tz <= iz1; tz += 1) {
            for (let tx = ix; tx <= ix1; tx += 1) {
              consumed[grid.index(tx, ty, tz)] = 1;
            }
          }
        }
        boxes.push({ ix0: ix, iy0: iy, iz0: iz, ix1, iy1, iz1, part: targetPart });
      }
    }
  }
  return boxes;
}

function buildGreedySliceBuffersForPart(grid, targetPart, voxelSizeMeters, hasSubmergedSkirt) {
  const positions = [];
  const normals = [];
  const colors = [];
  const indices = [];
  let vertexCursor = 0;
  let quadCount = 0;

  const isRoof = targetPart === PART_ROOF;
  const canOcclude = (np) => {
    if (np === 0) return false;
    if (!isRoof && np === PART_ROOF) return false;
    if (isRoof && np !== PART_ROOF) return false;
    return true;
  };

  const toWorldY = (iy) => {
    if (hasSubmergedSkirt && iy <= BUILDING_FOUNDATION_MIN_IY) {
      return BUILDING_FOUNDATION_MIN_Y;
    }
    return iy * voxelSizeMeters;
  };

  function emitQuad(v0, v1, v2, v3, nx, ny, nz, hex) {
    const rgb = hexToRgbNormalized(hex >>> 0);
    positions.push(v0[0], v0[1], v0[2], v1[0], v1[1], v1[2], v2[0], v2[1], v2[2], v3[0], v3[1], v3[2]);
    for (let k = 0; k < 4; k += 1) {
      normals.push(nx, ny, nz);
      colors.push(rgb[0], rgb[1], rgb[2]);
    }
    indices.push(vertexCursor, vertexCursor + 1, vertexCursor + 2, vertexCursor, vertexCursor + 2, vertexCursor + 3);
    vertexCursor += 4;
    quadCount += 1;
  }

  function sweep2D(mask, hasFace, wU, hV, emitRect) {
    for (let v = 0; v < hV; v += 1) {
      for (let u = 0; u < wU; ) {
        const off = v * wU + u;
        if (hasFace[off] === 0) {
          u += 1;
          continue;
        }
        const col = mask[off];
        let rw = 1;
        while (u + rw < wU && hasFace[v * wU + u + rw] === 1 && mask[v * wU + u + rw] === col) {
          rw += 1;
        }
        let rh = 1;
        outerH: while (v + rh < hV) {
          const rOff = (v + rh) * wU;
          for (let k = 0; k < rw; k += 1) {
            if (hasFace[rOff + u + k] !== 1 || mask[rOff + u + k] !== col) break outerH;
          }
          rh += 1;
        }
        for (let dv = 0; dv < rh; dv += 1) {
          const cOff = (v + dv) * wU;
          for (let du = 0; du < rw; du += 1) {
            hasFace[cOff + u + du] = 0;
          }
        }
        emitRect(u, v, rw, rh, col);
        u += rw;
      }
    }
  }

  // +Y and -Y slices
  {
    const maskP = new Uint32Array(grid.sizeX * grid.sizeZ);
    const hasP = new Uint8Array(grid.sizeX * grid.sizeZ);
    const maskN = new Uint32Array(grid.sizeX * grid.sizeZ);
    const hasN = new Uint8Array(grid.sizeX * grid.sizeZ);
    for (let iy = grid.minY; iy <= grid.maxY; iy += 1) {
      hasP.fill(0);
      hasN.fill(0);
      for (let iz = grid.minZ; iz <= grid.maxZ; iz += 1) {
        const v = iz - grid.minZ;
        for (let ix = grid.minX; ix <= grid.maxX; ix += 1) {
          const idx = grid.index(ix, iy, iz);
          if (grid.parts[idx] !== targetPart) continue;
          const u = ix - grid.minX;
          const col = grid.colors[idx];
          if (!canOcclude(grid.getPart(ix, iy + 1, iz))) {
            hasP[v * grid.sizeX + u] = 1;
            maskP[v * grid.sizeX + u] = col;
          }
          if (!canOcclude(grid.getPart(ix, iy - 1, iz))) {
            hasN[v * grid.sizeX + u] = 1;
            maskN[v * grid.sizeX + u] = col;
          }
        }
      }
      const yTop = toWorldY(iy + 1);
      const yBot = toWorldY(iy);
      sweep2D(maskP, hasP, grid.sizeX, grid.sizeZ, (u, v, rw, rh, col) => {
        const x0 = (grid.minX + u) * voxelSizeMeters;
        const x1 = (grid.minX + u + rw) * voxelSizeMeters;
        const z0 = (grid.minZ + v) * voxelSizeMeters;
        const z1 = (grid.minZ + v + rh) * voxelSizeMeters;
        emitQuad([x0, yTop, z1], [x1, yTop, z1], [x1, yTop, z0], [x0, yTop, z0], 0, 1, 0, col);
      });
      sweep2D(maskN, hasN, grid.sizeX, grid.sizeZ, (u, v, rw, rh, col) => {
        const x0 = (grid.minX + u) * voxelSizeMeters;
        const x1 = (grid.minX + u + rw) * voxelSizeMeters;
        const z0 = (grid.minZ + v) * voxelSizeMeters;
        const z1 = (grid.minZ + v + rh) * voxelSizeMeters;
        emitQuad([x0, yBot, z0], [x1, yBot, z0], [x1, yBot, z1], [x0, yBot, z1], 0, -1, 0, col);
      });
    }
  }

  // +Z and -Z slices
  {
    const maskP = new Uint32Array(grid.sizeX * grid.sizeY);
    const hasP = new Uint8Array(grid.sizeX * grid.sizeY);
    const maskN = new Uint32Array(grid.sizeX * grid.sizeY);
    const hasN = new Uint8Array(grid.sizeX * grid.sizeY);
    for (let iz = grid.minZ; iz <= grid.maxZ; iz += 1) {
      hasP.fill(0);
      hasN.fill(0);
      for (let iy = grid.minY; iy <= grid.maxY; iy += 1) {
        const v = iy - grid.minY;
        for (let ix = grid.minX; ix <= grid.maxX; ix += 1) {
          const idx = grid.index(ix, iy, iz);
          if (grid.parts[idx] !== targetPart) continue;
          const u = ix - grid.minX;
          const col = grid.colors[idx];
          if (!canOcclude(grid.getPart(ix, iy, iz + 1))) {
            hasP[v * grid.sizeX + u] = 1;
            maskP[v * grid.sizeX + u] = col;
          }
          if (!canOcclude(grid.getPart(ix, iy, iz - 1))) {
            hasN[v * grid.sizeX + u] = 1;
            maskN[v * grid.sizeX + u] = col;
          }
        }
      }
      const zFront = (iz + 1) * voxelSizeMeters;
      const zBack = iz * voxelSizeMeters;
      sweep2D(maskP, hasP, grid.sizeX, grid.sizeY, (u, v, rw, rh, col) => {
        const x0 = (grid.minX + u) * voxelSizeMeters;
        const x1 = (grid.minX + u + rw) * voxelSizeMeters;
        const y0 = toWorldY(grid.minY + v);
        const y1 = toWorldY(grid.minY + v + rh);
        emitQuad([x0, y0, zFront], [x1, y0, zFront], [x1, y1, zFront], [x0, y1, zFront], 0, 0, 1, col);
      });
      sweep2D(maskN, hasN, grid.sizeX, grid.sizeY, (u, v, rw, rh, col) => {
        const x0 = (grid.minX + u) * voxelSizeMeters;
        const x1 = (grid.minX + u + rw) * voxelSizeMeters;
        const y0 = toWorldY(grid.minY + v);
        const y1 = toWorldY(grid.minY + v + rh);
        emitQuad([x1, y0, zBack], [x0, y0, zBack], [x0, y1, zBack], [x1, y1, zBack], 0, 0, -1, col);
      });
    }
  }

  // +X and -X slices
  {
    const maskP = new Uint32Array(grid.sizeZ * grid.sizeY);
    const hasP = new Uint8Array(grid.sizeZ * grid.sizeY);
    const maskN = new Uint32Array(grid.sizeZ * grid.sizeY);
    const hasN = new Uint8Array(grid.sizeZ * grid.sizeY);
    for (let ix = grid.minX; ix <= grid.maxX; ix += 1) {
      hasP.fill(0);
      hasN.fill(0);
      for (let iy = grid.minY; iy <= grid.maxY; iy += 1) {
        const v = iy - grid.minY;
        for (let iz = grid.minZ; iz <= grid.maxZ; iz += 1) {
          const idx = grid.index(ix, iy, iz);
          if (grid.parts[idx] !== targetPart) continue;
          const u = iz - grid.minZ;
          const col = grid.colors[idx];
          if (!canOcclude(grid.getPart(ix + 1, iy, iz))) {
            hasP[v * grid.sizeZ + u] = 1;
            maskP[v * grid.sizeZ + u] = col;
          }
          if (!canOcclude(grid.getPart(ix - 1, iy, iz))) {
            hasN[v * grid.sizeZ + u] = 1;
            maskN[v * grid.sizeZ + u] = col;
          }
        }
      }
      const xRight = (ix + 1) * voxelSizeMeters;
      const xLeft = ix * voxelSizeMeters;
      sweep2D(maskP, hasP, grid.sizeZ, grid.sizeY, (u, v, rw, rh, col) => {
        const z0 = (grid.minZ + u) * voxelSizeMeters;
        const z1 = (grid.minZ + u + rw) * voxelSizeMeters;
        const y0 = toWorldY(grid.minY + v);
        const y1 = toWorldY(grid.minY + v + rh);
        emitQuad([xRight, y0, z1], [xRight, y0, z0], [xRight, y1, z0], [xRight, y1, z1], 1, 0, 0, col);
      });
      sweep2D(maskN, hasN, grid.sizeZ, grid.sizeY, (u, v, rw, rh, col) => {
        const z0 = (grid.minZ + u) * voxelSizeMeters;
        const z1 = (grid.minZ + u + rw) * voxelSizeMeters;
        const y0 = toWorldY(grid.minY + v);
        const y1 = toWorldY(grid.minY + v + rh);
        emitQuad([xLeft, y0, z0], [xLeft, y0, z1], [xLeft, y1, z1], [xLeft, y1, z0], -1, 0, 0, col);
      });
    }
  }

  const posArray = new Float32Array(positions);
  const normArray = new Float32Array(normals);
  const colArray = new Float32Array(colors);
  const idxArray = vertexCursor > 65535 ? new Uint32Array(indices) : new Uint16Array(indices);
  return {
    posArray,
    normArray,
    colArray,
    idxArray,
    vertexCount: vertexCursor,
    quadCount,
    estimatedGpuBytes: posArray.byteLength + normArray.byteLength + colArray.byteLength + idxArray.byteLength,
  };
}

function buildBuffersFromBoxes(grid, boxes, voxelSizeMeters, hasSubmergedSkirt) {
  const positions = [];
  const normals = [];
  const colors = [];
  const indices = [];
  let vertexCursor = 0;
  let quadCount = 0;

  const toWorldY = (iy) => {
    if (hasSubmergedSkirt && iy <= BUILDING_FOUNDATION_MIN_IY) {
      return BUILDING_FOUNDATION_MIN_Y;
    }
    return iy * voxelSizeMeters;
  };

  function emitQuad(v0, v1, v2, v3, nx, ny, nz, rgb) {
    positions.push(
      v0[0], v0[1], v0[2],
      v1[0], v1[1], v1[2],
      v2[0], v2[1], v2[2],
      v3[0], v3[1], v3[2]
    );
    for (let k = 0; k < 4; k += 1) {
      normals.push(nx, ny, nz);
      colors.push(rgb[0], rgb[1], rgb[2]);
    }
    indices.push(
      vertexCursor,
      vertexCursor + 1,
      vertexCursor + 2,
      vertexCursor,
      vertexCursor + 2,
      vertexCursor + 3
    );
    vertexCursor += 4;
    quadCount += 1;
  }

  for (const box of boxes) {
    const x0 = box.ix0 * voxelSizeMeters;
    const x1 = (box.ix1 + 1) * voxelSizeMeters;
    const y0 = toWorldY(box.iy0);
    const y1 = toWorldY(box.iy1 + 1);
    const z0 = box.iz0 * voxelSizeMeters;
    const z1 = (box.iz1 + 1) * voxelSizeMeters;
    const rgb = hexToRgbNormalized(box.colorHex);

    if (!isFaceOccluded(grid, box, '+Y')) {
      emitQuad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], 0, 1, 0, rgb);
    }
    if (!isFaceOccluded(grid, box, '-Y')) {
      emitQuad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], 0, -1, 0, rgb);
    }
    if (!isFaceOccluded(grid, box, '+X')) {
      emitQuad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], 1, 0, 0, rgb);
    }
    if (!isFaceOccluded(grid, box, '-X')) {
      emitQuad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], -1, 0, 0, rgb);
    }
    if (!isFaceOccluded(grid, box, '+Z')) {
      emitQuad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], 0, 0, 1, rgb);
    }
    if (!isFaceOccluded(grid, box, '-Z')) {
      emitQuad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], 0, 0, -1, rgb);
    }
  }

  const posArray = new Float32Array(positions);
  const normArray = new Float32Array(normals);
  const colArray = new Float32Array(colors);
  const idxArray =
    vertexCursor > 65535 ? new Uint32Array(indices) : new Uint16Array(indices);

  return {
    posArray,
    normArray,
    colArray,
    idxArray,
    vertexCount: vertexCursor,
    quadCount,
    estimatedGpuBytes:
      posArray.byteLength + normArray.byteLength + colArray.byteLength + idxArray.byteLength,
  };
}

function createBufferGeom(threeNs, buffers, name) {
  if (threeNs && typeof threeNs.BufferGeometry === 'function' && typeof threeNs.BufferAttribute === 'function') {
    const geom = new threeNs.BufferGeometry();
    geom.name = name;
    geom.setAttribute('position', new threeNs.BufferAttribute(buffers.posArray, 3));
    geom.setAttribute('normal', new threeNs.BufferAttribute(buffers.normArray, 3));
    geom.setAttribute('color', new threeNs.BufferAttribute(buffers.colArray, 3));
    geom.setIndex(new threeNs.BufferAttribute(buffers.idxArray, 1));
    return geom;
  }
  return {
    isBufferGeometry: true,
    name,
    disposed: false,
    attributes: {
      position: { array: buffers.posArray, itemSize: 3, count: buffers.vertexCount },
      normal: { array: buffers.normArray, itemSize: 3, count: buffers.vertexCount },
      color: { array: buffers.colArray, itemSize: 3, count: buffers.vertexCount },
    },
    index: { array: buffers.idxArray, itemSize: 1, count: buffers.idxArray.length },
    dispose() {
      this.disposed = true;
    },
  };
}

function createSharedMat(threeNs, key) {
  if (threeNs && typeof threeNs.MeshStandardMaterial === 'function') {
    return new threeNs.MeshStandardMaterial({
      name: key,
      vertexColors: true,
      roughness: 0.85,
      metalness: 0.08,
    });
  }
  return {
    isMaterial: true,
    name: key,
    vertexColors: true,
    roughness: 0.85,
    metalness: 0.08,
    disposed: false,
    dispose() {
      this.disposed = true;
    },
  };
}

function createMeshObj(threeNs, geometry, material, name, instanced) {
  if (threeNs && typeof threeNs.Mesh === 'function') {
    const m = new threeNs.Mesh(geometry, material);
    m.name = name;
    return m;
  }
  return {
    isObject3D: true,
    isMesh: true,
    isInstancedMicroVoxelBatch: Boolean(instanced),
    name,
    geometry,
    material,
    parent: null,
    children: [],
    visible: true,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    userData: {},
  };
}

function createGroupObj(threeNs, name) {
  if (threeNs && typeof threeNs.Group === 'function') {
    const g = new threeNs.Group();
    g.name = name;
    return g;
  }
  return {
    isObject3D: true,
    isGroup: true,
    name,
    parent: null,
    children: [],
    visible: true,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    userData: {},
    add(...items) {
      for (const child of items) {
        if (!child) continue;
        if (child.parent && typeof child.parent.remove === 'function') {
          child.parent.remove(child);
        }
        child.parent = this;
        if (!this.children.includes(child)) {
          this.children.push(child);
        }
      }
      return this;
    },
    remove(...items) {
      for (const child of items) {
        const idx = this.children.indexOf(child);
        if (idx !== -1) {
          this.children.splice(idx, 1);
          child.parent = null;
        }
      }
      return this;
    },
    traverse(cb) {
      cb(this);
      for (const child of this.children) {
        if (typeof child.traverse === 'function') {
          child.traverse(cb);
        } else {
          cb(child);
        }
      }
    },
  };
}

/**
 * Lazily builds the micro-voxel visual hierarchy for any of the 12 Mistfen cultural assets,
 * verifies 6-neighborhood BFS zero-floating-voxel grounding, and tracks GPU handles in ctx.scope.
 */
export function buildMistfenCulturalVisual(spec, ctx = {}) {
  const scope = ctx && typeof ctx.scope === 'object' && ctx.scope !== null ? ctx.scope : null;
  const threeNs = ctx && typeof ctx.three === 'object' && ctx.three !== null ? ctx.three : null;
  const externalMaterials =
    ctx && typeof ctx.sharedMaterials === 'object' && ctx.sharedMaterials !== null
      ? ctx.sharedMaterials
      : null;

  const isAppraised =
    ctx?.isAppraised !== undefined
      ? Boolean(ctx.isAppraised)
      : ctx?.visualState !== 'unidentified';

  const { grid } = stampMistfenVoxelGrid(spec, {
    prosperityState: ctx?.prosperityState || 'flourishing',
    isAppraised,
  });

  const connectivity = verifyMistfenZeroFloatingVoxels6N(grid);
  if (!connectivity.zeroFloatingVoxelsVerified) {
    throw new Error(
      `[buildMistfenCulturalVisual] Floating voxels detected in "${spec.id}": ${connectivity.floatingVoxelCount}`
    );
  }

  const retainedHandles = [];
  const ownedFallbackDisposables = [];

  function resolveMat(key) {
    if (externalMaterials && externalMaterials[key]) {
      return externalMaterials[key];
    }
    const mat = createSharedMat(threeNs, key);
    if (scope && typeof scope.retain === 'function') {
      const h = scope.retain(mat, {
        kind: 'material',
        sharedKey: key,
        estimatedGpuBytes: 256,
      });
      retainedHandles.push(h);
      return h.value || mat;
    }
    ownedFallbackDisposables.push(mat);
    return mat;
  }

  const matKeys = MISTFEN_SHARED_MATERIALS[spec.category];
  const mat0 = resolveMat(matKeys[0]);
  const mat1 = matKeys.length > 1 ? resolveMat(matKeys[1]) : mat0;
  const mat2 = matKeys.length > 2 ? resolveMat(matKeys[2]) : mat1;

  const partDefinitions = [
    { part: PART_A, suffix: 'primary', material: mat0, detachableRoof: false },
    { part: PART_B, suffix: 'secondary', material: mat1, detachableRoof: false },
    { part: PART_C, suffix: 'accent', material: mat1, detachableRoof: false },
    { part: PART_ROOF, suffix: 'cutaway_roof', material: mat2, detachableRoof: true },
  ];

  const hasSubmergedSkirt = spec.category === 'building';
  const rootGroup = createGroupObj(threeNs, spec.id);

  let totalPrimitives = 0;
  let totalVertices = 0;
  let totalQuads = 0;
  let drawCalls = 0;
  let roofMeshRef = null;

  for (const pd of partDefinitions) {
    const boxes = hasSubmergedSkirt
      ? (grid.structuralBoxCountByPart[pd.part] > 0
          ? new Array(grid.structuralBoxCountByPart[pd.part])
          : greedyMergeMistfenStructuralBoxes(grid, pd.part))
      : greedyMergeMistfenBoxes(grid, pd.part);
    if (boxes.length === 0) continue;

    const buffers = hasSubmergedSkirt
      ? buildGreedySliceBuffersForPart(grid, pd.part, spec.voxelSizeMeters, hasSubmergedSkirt)
      : buildBuffersFromBoxes(grid, boxes, spec.voxelSizeMeters, hasSubmergedSkirt);
    totalPrimitives += boxes.length;
    totalVertices += buffers.vertexCount;
    totalQuads += buffers.quadCount;
    drawCalls += 1;

    const geom = createBufferGeom(threeNs, buffers, `${spec.id}_${pd.suffix}_geom`);
    if (scope && typeof scope.retain === 'function') {
      retainedHandles.push(
        scope.retain(geom, {
          kind: 'geometry',
          estimatedGpuBytes: buffers.estimatedGpuBytes,
        })
      );
    } else {
      ownedFallbackDisposables.push(geom);
    }

    const mesh = createMeshObj(
      threeNs,
      geom,
      pd.material,
      `${spec.id}_${pd.suffix}`,
      spec.instanced
    );
    mesh.userData = {
      assetId: spec.id,
      detachableRoof: pd.detachableRoof,
      mergedBoxCount: boxes.length,
      quadCount: buffers.quadCount,
      vertexCount: buffers.vertexCount,
    };

    if (pd.detachableRoof) {
      roofMeshRef = mesh;
      if (ctx?.cutawayRoof === true) {
        mesh.visible = false;
      }
    }

    if (scope && typeof scope.retain === 'function') {
      retainedHandles.push(
        scope.retain(mesh, {
          kind: 'mesh',
          estimatedGpuBytes: 0,
        })
      );
    }
    rootGroup.add(mesh);
  }

  rootGroup.userData = {
    assetId: spec.id,
    domain: 'cultures',
    polityId: 'neutral_mistfen_apothecary_coven',
    category: spec.category,
    isAppraised,
    instanced: spec.instanced,
    roofMesh: roofMeshRef,
    setRoofCutaway(hidden) {
      if (roofMeshRef) {
        roofMeshRef.visible = !hidden;
      }
    },
    voxelAudit: Object.freeze({
      totalVoxels: connectivity.totalVoxels,
      groundedVoxels: connectivity.groundedVoxels,
      floatingVoxelCount: connectivity.floatingVoxelCount,
      zeroFloatingVoxelsVerified: connectivity.zeroFloatingVoxelsVerified,
      mergedPrimitiveCount: totalPrimitives,
      quadCount: totalQuads,
      vertexCount: totalVertices,
      drawCallCount: drawCalls,
    }),
  };

  let isDisposed = false;
  function disposeVisual() {
    if (isDisposed) return;
    isDisposed = true;

    for (let i = retainedHandles.length - 1; i >= 0; i -= 1) {
      const h = retainedHandles[i];
      if (h && !h.disposed && typeof h.release === 'function') {
        if (!scope || !scope.disposed) {
          h.release();
        }
      }
    }
    retainedHandles.length = 0;

    for (const d of ownedFallbackDisposables) {
      if (d && typeof d.dispose === 'function') {
        d.dispose();
      }
    }
    ownedFallbackDisposables.length = 0;

    if (Array.isArray(rootGroup.children)) {
      for (const child of [...rootGroup.children]) {
        if (typeof rootGroup.remove === 'function') {
          rootGroup.remove(child);
        }
      }
    }
  }

  return {
    assetId: spec.id,
    object3D: rootGroup,
    get disposed() {
      return isDisposed;
    },
    dispose: disposeVisual,
  };
}
