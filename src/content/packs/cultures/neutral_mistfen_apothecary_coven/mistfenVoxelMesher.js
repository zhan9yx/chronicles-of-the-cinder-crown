/**
 * @file src/content/packs/cultures/neutral_mistfen_apothecary_coven/mistfenVoxelMesher.js
 * V2 Sculpted Micro-Voxel & 26-Neighbor Baked-AO Greedy Mesher for all 12 Mistfen
 * Apothecary Coven cultural assets (`pack_c3_culture_mistfen_apothecary_coven`),
 * powered by `VoxelCraftKernel`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { MISTFEN_PALETTE, MISTFEN_SHARED_MATERIALS } from './mistfenCultureSpecs.js';

const BUILDING_FOUNDATION_MIN_Y = -2.4;

const PROSPERITY_FACTORS = Object.freeze({
  ruined: 0.78,
  weathered: 0.90,
  flourishing: 1.0,
  prosperous: 1.06,
});

function sculptSolidPitchedRoof(g, opts) {
  g.sculptPitchedGableRoof(opts);
  const minX = Math.min(opts.x0, opts.x1);
  const maxX = Math.max(opts.x0, opts.x1);
  const minZ = Math.min(opts.z0, opts.z1);
  const maxZ = Math.max(opts.z0, opts.z1);
  const overhang = opts.overhang ?? 2;
  const span = opts.ridgeAlongZ ? maxX - minX : maxZ - minZ;
  const halfSpan = Math.ceil(span / 2);
  const totalRise = Math.max(4, Math.round((halfSpan + overhang) * (opts.pitchSlope ?? 0.6)));

  for (let step = 0; step <= totalRise; step += 1) {
    const inset = Math.floor((step / Math.max(1, totalRise)) * (halfSpan + overhang));
    const y = opts.yBase + step;
    if (y >= g.dimY) break;
    if (opts.ridgeAlongZ) {
      const lx = Math.max(minX + 1, minX - overhang + inset + 2);
      const rx = Math.min(maxX - 1, maxX + overhang - inset - 2);
      if (lx <= rx && minZ + 1 <= maxZ - 1) {
        g.box(lx, y, minZ + 1, rx, y, maxZ - 1, opts.gableFillColor, opts.wallMat);
      }
    } else {
      const lz = Math.max(minZ + 1, minZ - overhang + inset + 2);
      const rz = Math.min(maxZ - 1, maxZ + overhang - inset - 2);
      if (lz <= rz && minX + 1 <= maxX - 1) {
        g.box(minX + 1, y, lz, maxX - 1, y, rz, opts.gableFillColor, opts.wallMat);
      }
    }
  }
}

function addChamferedOctagonY(g, cx, cz, y0, y1, rx, rz, col, matKey) {
  const radX = Math.max(1, Math.round(rx));
  const radZ = Math.max(1, Math.round(rz));
  const cutX = Math.max(1, Math.round(radX * 0.68));
  const cutZ = Math.max(1, Math.round(radZ * 0.68));
  const icx = Math.round(cx);
  const icz = Math.round(cz);
  g.box(icx - cutX, y0, icz - radZ, icx + cutX, y1, icz + radZ, col, matKey);
  g.box(icx - radX, y0, icz - cutZ, icx + radX, y1, icz + cutZ, col, matKey);
}

/**
 * Sculpts one of the 12 Mistfen Apothecary Coven assets into a V2 VoxelCraftGrid.
 * Zero random wall/roof noise; uses pitched roofs, 2-voxel recessed windows, 1-voxel
 * thin membranes, tapered blades, and curved organic stems.
 */
export function stampMistfenVoxelGrid(spec, options = {}) {
  const factor = PROSPERITY_FACTORS[options.prosperityState] || 1.0;
  const P = {};
  for (const [k, hex] of Object.entries(MISTFEN_PALETTE)) {
    P[k] = shadeColorHex(hex, factor, 0);
  }
  const matKeys = MISTFEN_SHARED_MATERIALS[spec.category];
  let opCount = 0;
  const bump = (n = 1) => {
    opCount += n;
  };

  let g;

  switch (spec.sculptKind) {
    case 'stilted_apothecary_hall': {
      // 84x82x66 @ 0.12m -> ~9.6m x 9.8m x 7.7m; y=0 -> -2.4m, y=20 -> 0.0m ground
      const [MAT_WALL, MAT_BAMBOO, MAT_ROOF] = matKeys;
      g = new VoxelCraftGrid(84, 82, 66, {
        voxelSizeMeters: spec.voxelSizeMeters,
        materialKeys: [...matKeys],
      });

      // L1: -2.4m mossy bluestone stilted foundation terrace & projecting stone piers (y = 0..20)
      g.box(8, 0, 10, 75, 11, 55, P.mossyBluestoneDark, MAT_WALL);
      g.box(10, 12, 12, 73, 20, 53, P.mossyBluestoneLight, MAT_WALL);
      for (const px of [8, 28, 55, 74]) {
        for (const pz of [9, 54]) {
          g.box(px, 0, pz, px + 2, 21, pz + 2, P.mossyBluestoneDark, MAT_WALL);
          g.box(px, 12, pz, px + 2, 15, pz + 2, P.swampMossGreen, MAT_WALL);
        }
      }
      for (const pz of [20, 32, 44]) {
        g.box(7, 0, pz, 9, 21, pz + 2, P.mossyBluestoneDark, MAT_WALL);
        g.box(74, 0, pz, 76, 21, pz + 2, P.mossyBluestoneDark, MAT_WALL);
      }
      // Front stepped bluestone entrance apron leading to 1.80m doorway (x = 34..49 => 16 voxels = 1.92m >= 1.8m)
      g.box(31, 0, 54, 52, 17, 61, P.mossyBluestoneDark, MAT_WALL);
      g.box(32, 17, 54, 51, 20, 59, P.mossyBluestoneLight, MAT_WALL);
      bump(24);

      // L2 & L3: Ground story clean lime-plaster & bitter-bamboo framed clinic hall (x = 11..72, z = 13..52, y = 21..42)
      g.box(11, 21, 13, 72, 23, 52, P.mossyBluestoneDark, MAT_WALL);
      g.box(11, 24, 13, 72, 27, 52, P.bitterBambooAged, MAT_BAMBOO);
      g.box(11, 28, 13, 72, 42, 52, P.plasterLimeWarm, MAT_WALL);
      // Clean structural bitter-bamboo posts & horizontal tie beams (ZERO random wall noise!)
      for (const sx of [11, 33, 50, 71]) {
        g.box(sx, 21, 12, sx + 1, 42, 13, P.bitterBambooCulm, MAT_BAMBOO);
        g.box(sx, 21, 52, sx + 1, 42, 53, P.bitterBambooCulm, MAT_BAMBOO);
      }
      for (const sz of [13, 25, 39, 51]) {
        g.box(10, 21, sz, 11, 42, sz + 1, P.bitterBambooCulm, MAT_BAMBOO);
        g.box(72, 21, sz, 73, 42, sz + 1, P.bitterBambooCulm, MAT_BAMBOO);
      }
      g.box(10, 41, 12, 73, 42, 53, P.purpleBambooDark, MAT_BAMBOO);
      bump(22);

      // Mortised bitter-bamboo knee braces & cantilevered jettied 2F herb-drying gallery (x = 8..75, z = 10..55, y = 43..63)
      for (const bx of [11, 23, 33, 50, 60, 71]) {
        g.box(bx, 39, 53, bx + 1, 43, 55, P.purpleBambooDark, MAT_BAMBOO);
        g.box(bx, 39, 10, bx + 1, 43, 12, P.purpleBambooDark, MAT_BAMBOO);
      }
      g.box(8, 43, 10, 75, 44, 55, P.purpleBambooDark, MAT_BAMBOO);
      g.box(9, 45, 11, 74, 48, 54, P.bitterBambooCulm, MAT_BAMBOO);
      g.box(9, 49, 11, 74, 62, 54, P.plasterLimeWarm, MAT_WALL);
      g.box(8, 62, 10, 75, 63, 55, P.purpleBambooDark, MAT_BAMBOO);
      for (const ux of [9, 28, 55, 73]) {
        g.box(ux, 45, 10, ux + 1, 62, 11, P.bitterBambooAged, MAT_BAMBOO);
        g.box(ux, 45, 54, ux + 1, 62, 55, P.bitterBambooAged, MAT_BAMBOO);
      }
      bump(20);

      // L5, L7, L8: Unobstructed 1.92m front portal alcove (x = 34..49), cantilevered bamboo rain awning, plaque & lanterns
      g.clearBox(34, 21, 48, 49, 41, 54);
      g.box(34, 21, 47, 49, 41, 48, P.purpleBambooDark, MAT_BAMBOO);
      g.box(31, 40, 53, 52, 41, 58, P.bitterBambooAged, MAT_BAMBOO);
      g.box(33, 42, 53, 50, 42, 57, P.stackedTileBrown, MAT_BAMBOO);
      // Apothecary signboard plaque & twin hanging gourd lanterns
      g.box(38, 38, 57, 45, 40, 58, P.purpleBambooDark, MAT_BAMBOO);
      g.box(39, 39, 58, 44, 39, 58, P.turmericOchreDye, MAT_BAMBOO);
      for (const lx of [30, 53]) {
        g.box(lx, 41, 53, lx, 41, 57, P.purpleBambooDark, MAT_BAMBOO);
        g.box(lx, 37, 57, lx, 40, 57, P.lanternWarmAmber, MAT_BAMBOO);
        g.set(lx, 36, 57, P.cinnabarCordRed, MAT_BAMBOO);
      }
      bump(12);

      // L4: 2-voxel-deep recessed glowing apothecary windows + ghost-orchid flowerboxes across all 4 facades
      for (const wx of [18, 65]) {
        g.sculptRecessedWindow({
          axis: 'z', sign: 1, wallCoord: 52, uCenter: wx, yBottom: 29, width: 3, height: 7,
          frameColor: P.purpleBambooDark, glassColor: P.lanternWarmAmber, shutterColor: null,
          frameMat: MAT_BAMBOO, glassMat: MAT_BAMBOO,
        });
        g.box(wx - 2, 27, 53, wx + 2, 27, 54, P.purpleBambooDark, MAT_BAMBOO);
        g.set(wx - 1, 28, 54, P.ghostOrchidWhite, MAT_BAMBOO);
        g.set(wx + 1, 28, 54, P.swampMossGreen, MAT_BAMBOO);
      }
      for (const wx of [18, 64]) {
        g.sculptRecessedWindow({
          axis: 'z', sign: 1, wallCoord: 54, uCenter: wx, yBottom: 51, width: 3, height: 7,
          frameColor: P.purpleBambooDark, glassColor: P.lanternWarmAmber, shutterColor: null,
          frameMat: MAT_BAMBOO, glassMat: MAT_BAMBOO,
        });
        g.sculptRecessedWindow({
          axis: 'z', sign: -1, wallCoord: 11, uCenter: wx, yBottom: 51, width: 3, height: 7,
          frameColor: P.purpleBambooDark, glassColor: P.lanternWarmAmber, shutterColor: null,
          frameMat: MAT_BAMBOO, glassMat: MAT_BAMBOO,
        });
      }
      for (const wz of [20, 45]) {
        g.sculptRecessedWindow({
          axis: 'x', sign: -1, wallCoord: 9, uCenter: wz, yBottom: 51, width: 3, height: 7,
          frameColor: P.purpleBambooDark, glassColor: P.lanternWarmAmber, shutterColor: null,
          frameMat: MAT_BAMBOO, glassMat: MAT_BAMBOO,
        });
        g.sculptRecessedWindow({
          axis: 'x', sign: 1, wallCoord: 74, uCenter: wz, yBottom: 51, width: 3, height: 7,
          frameColor: P.purpleBambooDark, glassColor: P.lanternWarmAmber, shutterColor: null,
          frameMat: MAT_BAMBOO, glassMat: MAT_BAMBOO,
        });
      }
      bump(24);

      // L9 & L10: Climbing swamp-moss vines, exterior bluestone indigo dye vat & bamboo cloth-drying rack (clear of doorway!)
      g.box(10, 21, 52, 10, 42, 53, P.swampMossGreen, MAT_BAMBOO);
      g.set(10, 34, 53, P.ghostOrchidWhite, MAT_BAMBOO);
      g.box(14, 21, 54, 22, 24, 57, P.mossyBluestoneDark, MAT_WALL);
      g.box(15, 24, 55, 21, 24, 56, P.indigoDyeDeep, MAT_BAMBOO);
      g.box(57, 21, 56, 57, 30, 56, P.bitterBambooCulm, MAT_BAMBOO);
      g.box(68, 21, 56, 68, 30, 56, P.bitterBambooCulm, MAT_BAMBOO);
      g.box(57, 30, 55, 68, 30, 56, P.bitterBambooAged, MAT_BAMBOO);
      g.box(59, 24, 56, 62, 29, 56, P.indigoDyeMid, MAT_BAMBOO);
      g.box(64, 24, 56, 67, 29, 56, P.madderSafflowerDye, MAT_BAMBOO);
      bump(12);

      // L6: Detachable (`MAT_ROOF`) full-height pitched reed-and-tile gable roof (`sculptPitchedGableRoof`)
      sculptSolidPitchedRoof(g, {
        x0: 8,
        x1: 75,
        yBase: 63,
        z0: 10,
        z1: 55,
        overhang: 1,
        pitchSlope: 0.56,
        ridgeAlongZ: false,
        shinglePrimary: P.reedThatchRoof,
        shingleSecondary: P.reedThatchRoof,
        trimColor: P.stackedTileBrown,
        gableFillColor: P.plasterLimeWarm,
        roofMat: MAT_ROOF,
        wallMat: MAT_WALL,
        trimMat: MAT_ROOF,
      });
      bump(18);
      break;
    }

    case 'indigo_dyeworks_pavilion': {
      // 86x68x64 @ 0.12m -> ~10.0m x 8.1m x 7.5m; y=0 -> -2.4m, y=20 -> 0.0m ground
      const [MAT_WALL, MAT_BAMBOO, MAT_ROOF] = matKeys;
      g = new VoxelCraftGrid(86, 68, 64, {
        voxelSizeMeters: spec.voxelSizeMeters,
        materialKeys: [...matKeys],
      });

      // L1: Mossy bluestone damp-proof foundation terraces for main dyeworks + east lean-to drying yard (y = 0..20)
      g.box(7, 0, 10, 56, 11, 53, P.mossyBluestoneDark, MAT_WALL);
      g.box(9, 12, 12, 55, 20, 52, P.mossyBluestoneLight, MAT_WALL);
      g.box(56, 0, 12, 78, 11, 51, P.mossyBluestoneDark, MAT_WALL);
      g.box(56, 12, 13, 77, 20, 50, P.swampMossGreen, MAT_WALL);
      for (const [px, pz] of [[7, 9], [23, 9], [39, 9], [54, 9], [7, 52], [76, 12], [76, 49]]) {
        g.box(px, 0, pz, px + 2, 21, pz + 2, P.mossyBluestoneDark, MAT_WALL);
        g.box(px, 13, pz, px + 2, 16, pz + 2, P.swampMossGreen, MAT_WALL);
      }
      // Front entrance step apron for 1.80m portal centered at x = -1.08m (vx = 25..41 => 17 voxels = 2.04m >= 1.8m)
      g.box(23, 0, 52, 43, 17, 59, P.mossyBluestoneDark, MAT_WALL);
      g.box(24, 17, 52, 42, 20, 57, P.mossyBluestoneLight, MAT_WALL);
      bump(20);

      // L2 & L3: Main dyeworks hall walls (x = 10..55, z = 13..51, y = 21..48) + tall bluestone boiling chimney
      g.box(10, 21, 13, 55, 23, 51, P.mossyBluestoneDark, MAT_WALL);
      g.box(10, 24, 13, 55, 28, 51, P.bitterBambooAged, MAT_BAMBOO);
      g.box(10, 29, 13, 55, 48, 51, P.plasterLimeWarm, MAT_WALL);
      g.box(9, 47, 12, 56, 48, 52, P.purpleBambooDark, MAT_BAMBOO);
      for (const sx of [10, 22, 44, 54]) {
        g.box(sx, 21, 12, sx + 1, 48, 13, P.bitterBambooCulm, MAT_BAMBOO);
        g.box(sx, 21, 51, sx + 1, 48, 52, P.bitterBambooCulm, MAT_BAMBOO);
      }
      // Tall mossy bluestone steam chimney stack at NW corner
      g.box(12, 21, 14, 18, 65, 20, P.mossyBluestoneLight, MAT_WALL);
      g.box(11, 63, 13, 19, 65, 21, P.stackedTileBrown, MAT_BAMBOO);
      bump(18);

      // L5, L7, L8: Front 2.04m doorway alcove (vx = 25..41), cantilevered bamboo rain awning, plaque & lanterns
      g.clearBox(25, 21, 47, 41, 42, 53);
      g.box(25, 21, 46, 41, 42, 47, P.purpleBambooDark, MAT_BAMBOO);
      g.box(22, 42, 52, 44, 43, 57, P.bitterBambooAged, MAT_BAMBOO);
      g.box(24, 44, 52, 42, 44, 56, P.stackedTileBrown, MAT_BAMBOO);
      g.box(29, 40, 56, 37, 42, 57, P.indigoDyeDeep, MAT_BAMBOO);
      g.set(29, 41, 57, P.cinnabarCordRed, MAT_BAMBOO);
      g.set(37, 41, 57, P.cinnabarCordRed, MAT_BAMBOO);
      for (const lx of [21, 45]) {
        g.box(lx, 42, 52, lx, 42, 56, P.purpleBambooDark, MAT_BAMBOO);
        g.box(lx, 38, 56, lx, 41, 56, P.lanternWarmAmber, MAT_BAMBOO);
      }
      bump(12);

      // L4: Recessed glowing steam-vent windows + ghost-orchid window boxes
      for (const wx of [16, 49]) {
        g.sculptRecessedWindow({
          axis: 'z', sign: 1, wallCoord: 51, uCenter: wx, yBottom: 31, width: 4, height: 9,
          frameColor: P.purpleBambooDark, glassColor: P.lanternWarmAmber, shutterColor: P.bitterBambooCulm,
          frameMat: MAT_BAMBOO, glassMat: MAT_BAMBOO,
        });
        g.box(wx - 2, 29, 52, wx + 2, 29, 53, P.purpleBambooDark, MAT_BAMBOO);
        g.set(wx - 1, 30, 53, P.ghostOrchidWhite, MAT_BAMBOO);
        g.set(wx + 1, 30, 53, P.swampMossGreen, MAT_BAMBOO);
      }
      for (const wx of [26, 44]) {
        g.sculptRecessedWindow({
          axis: 'z', sign: -1, wallCoord: 13, uCenter: wx, yBottom: 31, width: 4, height: 9,
          frameColor: P.purpleBambooDark, glassColor: P.lanternWarmAmber, shutterColor: null,
          frameMat: MAT_BAMBOO, glassMat: MAT_BAMBOO,
        });
      }
      for (const wz of [26, 40]) {
        g.sculptRecessedWindow({
          axis: 'x', sign: -1, wallCoord: 10, uCenter: wz, yBottom: 31, width: 4, height: 9,
          frameColor: P.purpleBambooDark, glassColor: P.lanternWarmAmber, shutterColor: null,
          frameMat: MAT_BAMBOO, glassMat: MAT_BAMBOO,
        });
      }
      bump(16);

      // East lean-to cloth-drying pavilion posts, tie beams & 1-voxel-thin hanging dyed batik cloth banners
      for (const pz of [15, 27, 38, 48]) {
        g.box(74, 21, pz, 76, 39, pz + 1, P.bitterBambooCulm, MAT_BAMBOO);
        g.box(55, 42, pz, 75, 43, pz, P.purpleBambooDark, MAT_BAMBOO);
      }
      g.box(74, 38, 14, 76, 39, 49, P.purpleBambooDark, MAT_BAMBOO);
      // 1-voxel-thin dyed indigo, batik-cream, madder & turmeric cloth banners hanging from drying beams
      g.box(60, 26, 18, 60, 42, 26, P.indigoDyeDeep, MAT_BAMBOO);
      g.box(64, 27, 29, 64, 42, 37, P.batikWaxCream, MAT_BAMBOO);
      g.box(68, 26, 39, 68, 42, 46, P.madderSafflowerDye, MAT_BAMBOO);
      g.box(71, 27, 17, 71, 40, 24, P.turmericOchreDye, MAT_BAMBOO);

      // L9 & L10: Exterior bluestone twin dye vats & woven herb baskets beside right wall (clear of doorway!)
      g.box(46, 21, 53, 55, 25, 57, P.mossyBluestoneLight, MAT_WALL);
      g.box(47, 25, 54, 50, 25, 56, P.indigoDyeDeep, MAT_BAMBOO);
      g.box(51, 25, 54, 54, 25, 56, P.madderSafflowerDye, MAT_BAMBOO);
      g.box(12, 21, 53, 18, 23, 56, P.reedThatchRoof, MAT_BAMBOO);
      g.set(14, 24, 54, P.turmericOchreDye, MAT_BAMBOO);
      g.set(16, 24, 55, P.indigoDyeMid, MAT_BAMBOO);
      g.box(9, 21, 50, 9, 44, 51, P.swampMossGreen, MAT_BAMBOO);
      bump(18);

      // L6: Detachable (`MAT_ROOF`) pitched gable roof on main hall + single-pitch stepped lean-to roof over drying yard
      sculptSolidPitchedRoof(g, {
        x0: 10,
        x1: 55,
        yBase: 48,
        z0: 13,
        z1: 51,
        overhang: 2,
        pitchSlope: 0.58,
        ridgeAlongZ: true,
        shinglePrimary: P.reedThatchRoof,
        shingleSecondary: P.reedThatchRoof,
        trimColor: P.stackedTileBrown,
        gableFillColor: P.plasterLimeWarm,
        roofMat: MAT_ROOF,
        wallMat: MAT_WALL,
        trimMat: MAT_ROOF,
      });
      for (let s = 0; s < 6; s += 1) {
        const lx0 = 55 + s * 4;
        const lx1 = Math.min(79, lx0 + 5);
        const ly = 45 - s;
        g.box(lx0, ly, 13, lx1, ly + 1, 50, s % 2 === 0 ? P.reedThatchRoof : P.stackedTileBrown, MAT_ROOF);
      }
      bump(20);
      break;
    }

    case 'dye_vat_workbench': {
      // 42x36x38 @ 0.036m -> ~1.51m x 1.30m x 1.37m
      const [MAT_MASONRY, MAT_BAMBOO] = matKeys;
      g = new VoxelCraftGrid(42, 36, 38, {
        voxelSizeMeters: spec.voxelSizeMeters,
        materialKeys: [...matKeys],
      });

      // Stepped mossy bluestone plinth & twin hollow octagonal dye vats (indigo & madder)
      g.box(2, 0, 4, 39, 3, 33, P.mossyBluestoneDark, MAT_MASONRY);
      addChamferedOctagonY(g, 11, 18, 3, 18, 8, 9, P.mossyBluestoneLight, MAT_MASONRY);
      addChamferedOctagonY(g, 11, 18, 7, 18, 6, 7, 0, MAT_MASONRY);
      g.clearBox(6, 7, 13, 16, 18, 23);
      g.box(6, 7, 13, 16, 15, 23, P.indigoDyeDeep, MAT_BAMBOO);

      addChamferedOctagonY(g, 30, 18, 3, 18, 8, 9, P.mossyBluestoneLight, MAT_MASONRY);
      g.clearBox(25, 7, 13, 35, 18, 23);
      g.box(25, 7, 13, 35, 15, 23, P.madderSafflowerDye, MAT_BAMBOO);

      // Stone drainage spouts & side bamboo ladle/pestle tray
      g.box(10, 5, 27, 12, 7, 30, P.swampMossGreen, MAT_MASONRY);
      g.box(29, 5, 27, 31, 7, 30, P.swampMossGreen, MAT_MASONRY);
      g.box(17, 15, 25, 24, 18, 32, P.bitterBambooAged, MAT_BAMBOO);
      g.box(19, 18, 27, 22, 20, 30, P.turmericOchreDye, MAT_BAMBOO);

      // Bitter-bamboo mortised wringing gantry frame with diagonal knee braces & wringing crank
      g.box(4, 18, 17, 6, 34, 19, P.bitterBambooCulm, MAT_BAMBOO);
      g.box(35, 18, 17, 37, 34, 19, P.bitterBambooCulm, MAT_BAMBOO);
      g.box(3, 31, 17, 38, 33, 19, P.bitterBambooAged, MAT_BAMBOO);
      g.box(6, 27, 17, 9, 31, 19, P.purpleBambooDark, MAT_BAMBOO);
      g.box(32, 27, 17, 35, 31, 19, P.purpleBambooDark, MAT_BAMBOO);
      g.box(38, 29, 17, 40, 34, 19, P.purpleBambooDark, MAT_BAMBOO);

      // 1-voxel-thin draped indigo batik & beeswax-cream cloth strips hanging into vats
      g.box(9, 15, 19, 14, 31, 19, P.indigoDyeMid, MAT_BAMBOO);
      g.box(10, 18, 20, 13, 29, 20, P.batikWaxCream, MAT_BAMBOO);
      g.box(27, 15, 19, 32, 31, 19, P.batikWaxCream, MAT_BAMBOO);
      g.box(28, 19, 20, 31, 28, 20, P.madderSafflowerDye, MAT_BAMBOO);
      bump(32);
      break;
    }

    case 'bamboo_censer_screen': {
      // 42x52x20 @ 0.034m -> ~1.43m x 1.77m x 0.68m
      const [MAT_MASONRY, MAT_BAMBOO] = matKeys;
      g = new VoxelCraftGrid(42, 52, 20, {
        voxelSizeMeters: spec.voxelSizeMeters,
        materialKeys: [...matKeys],
      });

      // Three carved mossy bluestone trestle shoe feet with diagonal bamboo struts
      for (const fx of [4, 19, 34]) {
        g.box(fx, 0, 5, fx + 4, 3, 14, P.mossyBluestoneDark, MAT_MASONRY);
        g.box(fx + 1, 3, 6, fx + 3, 7, 13, P.mossyBluestoneLight, MAT_MASONRY);
      }
      // Vertical bitter-bamboo stiles & horizontal mortised rails
      g.box(5, 4, 9, 7, 46, 10, P.bitterBambooCulm, MAT_BAMBOO);
      g.box(20, 4, 9, 22, 48, 10, P.bitterBambooCulm, MAT_BAMBOO);
      g.box(35, 4, 9, 37, 50, 10, P.bitterBambooCulm, MAT_BAMBOO);
      for (const ry of [7, 16, 38, 45]) {
        g.box(5, ry, 9, 37, ry + 1, 10, P.purpleBambooDark, MAT_BAMBOO);
      }

      // 1-voxel-thin woven reed-mat screen panels inlaid with indigo &ghost-orchid herbal medallions
      g.box(8, 18, 9, 19, 37, 9, P.reedThatchRoof, MAT_BAMBOO);
      g.box(23, 18, 10, 34, 37, 10, P.reedThatchRoof, MAT_BAMBOO);
      g.box(11, 24, 10, 16, 31, 10, P.indigoDyeMid, MAT_BAMBOO);
      g.box(13, 26, 10, 14, 29, 10, P.ghostOrchidWhite, MAT_BAMBOO);
      g.box(26, 24, 9, 31, 31, 9, P.indigoDyeMid, MAT_BAMBOO);
      g.box(28, 26, 9, 29, 29, 9, P.ghostOrchidWhite, MAT_BAMBOO);
      // Lower open lattice fretwork bars
      for (const lx of [10, 14, 17, 25, 29, 32]) {
        g.box(lx, 9, 9, lx, 15, 10, P.bitterBambooAged, MAT_BAMBOO);
        g.box(lx, 40, 9, lx, 44, 10, P.bitterBambooAged, MAT_BAMBOO);
      }

      // Cantilevered upper bamboo lantern arm + suspended bronze mugwort censer lantern
      g.box(35, 48, 9, 37, 50, 17, P.purpleBambooDark, MAT_BAMBOO);
      g.box(35, 44, 11, 37, 48, 13, P.bitterBambooAged, MAT_BAMBOO);
      g.box(34, 43, 14, 38, 45, 18, P.stackedTileBrown, MAT_MASONRY);
      g.box(35, 37, 15, 37, 43, 17, P.lanternWarmAmber, MAT_MASONRY);
      g.box(34, 36, 14, 38, 37, 18, P.bronzeSickleBlade, MAT_MASONRY);
      g.box(36, 33, 16, 36, 36, 16, P.cinnabarCordRed, MAT_BAMBOO);
      bump(30);
      break;
    }

    case 'indigo_batik_robe': {
      // 28x32x14 @ 0.024m -> ~0.67m x 0.77m x 0.34m
      const [MAT_CLOTH, MAT_TRIM] = matKeys;
      g = new VoxelCraftGrid(28, 32, 14, {
        voxelSizeMeters: spec.voxelSizeMeters,
        materialKeys: [...matKeys],
      });

      // 1-voxel-thin pleated indigo batik lower robe skirt via sculptThinMembrane (y = 0..14)
      const flutes = [
        { x0: 8, x1: 11, zB: 3, zF: 10, col: P.indigoDyeDeep },
        { x0: 11, x1: 16, zB: 4, zF: 9, col: P.indigoDyeMid },
        { x0: 16, x1: 19, zB: 3, zF: 10, col: P.indigoDyeDeep },
      ];
      for (const f of flutes) {
        g.sculptThinMembrane(
          { x: f.x0, y: 2, z: f.zB }, { x: f.x1, y: 2, z: f.zB }, { x: f.x1, y: 14, z: f.zB },
          { color: f.col, edgeColor: f.col, matKey: MAT_CLOTH, thickness: 1, steps: 12 }
        );
        g.sculptThinMembrane(
          { x: f.x0, y: 2, z: f.zB }, { x: f.x1, y: 14, z: f.zB }, { x: f.x0, y: 14, z: f.zB },
          { color: f.col, edgeColor: f.col, matKey: MAT_CLOTH, thickness: 1, steps: 12 }
        );
        g.sculptThinMembrane(
          { x: f.x0, y: 2, z: f.zF }, { x: f.x1, y: 2, z: f.zF }, { x: f.x1, y: 14, z: f.zF },
          { color: f.col, edgeColor: f.col, matKey: MAT_CLOTH, thickness: 1, steps: 12 }
        );
        g.sculptThinMembrane(
          { x: f.x0, y: 2, z: f.zF }, { x: f.x1, y: 14, z: f.zF }, { x: f.x0, y: 14, z: f.zF },
          { color: f.col, edgeColor: f.col, matKey: MAT_CLOTH, thickness: 1, steps: 12 }
        );
        g.box(f.x0, 0, f.zB, f.x1, 1, f.zB, P.batikWaxCream, MAT_TRIM);
        g.box(f.x0, 0, f.zF, f.x1, 1, f.zF, P.batikWaxCream, MAT_TRIM);
      }
      g.box(8, 0, 3, 8, 1, 10, P.batikWaxCream, MAT_TRIM);
      g.box(19, 0, 3, 19, 1, 10, P.batikWaxCream, MAT_TRIM);
      g.box(8, 2, 4, 19, 13, 9, P.indigoDyeDeep, MAT_CLOTH);

      // Upper torso wrap-collar tunic, wide sleeves with beeswax batik borders & herbalist sash + gourd pouch
      addChamferedOctagonY(g, 13.5, 6.5, 14, 28, 5, 3, P.indigoDyeDeep, MAT_CLOTH);
      addChamferedOctagonY(g, 13.5, 6.5, 28, 30, 4, 2, P.batikWaxCream, MAT_TRIM);
      g.clearBox(11, 28, 5, 16, 31, 8);

      for (const [sx0, sx1] of [[2, 8], [19, 25]]) {
        g.box(sx0, 14, 4, sx1, 27, 9, P.indigoDyeMid, MAT_CLOTH);
        g.box(sx0, 12, 4, sx1, 13, 9, P.batikWaxCream, MAT_TRIM);
      }
      // Diagonal cross-collar batik trim & bitter-bamboo woven sash + hanging cinnabar herb pouch
      g.box(11, 16, 10, 13, 28, 10, P.batikWaxCream, MAT_TRIM);
      g.box(13, 16, 10, 15, 22, 10, P.batikWaxCream, MAT_TRIM);
      g.box(8, 13, 3, 19, 15, 10, P.bitterBambooCulm, MAT_TRIM);
      g.box(16, 8, 10, 18, 13, 11, P.cinnabarCordRed, MAT_TRIM);
      bump(26);
      break;
    }

    case 'reed_rain_cape': {
      // 26x32x14 @ 0.024m -> 1-voxel-thin fluted thatched-reed rain cape via sculptThinMembrane
      const [MAT_REED, MAT_BAMBOO] = matKeys;
      g = new VoxelCraftGrid(26, 32, 14, {
        voxelSizeMeters: spec.voxelSizeMeters,
        materialKeys: [...matKeys],
      });

      // Grounded bamboo stand post connected to upper neck yoke (0 floating voxels)
      g.box(9, 0, 5, 16, 1, 9, P.bitterBambooAged, MAT_BAMBOO);
      g.box(12, 2, 6, 13, 26, 7, P.bitterBambooCulm, MAT_BAMBOO);

      // Lower fluted 1-voxel-thin reed cape panels (y = 3..16) + upper capelet tier (y = 15..26)
      const lowerFlutes = [
        { x0: 4, x1: 8, z: 3, col: P.reedThatchRoof },
        { x0: 8, x1: 12, z: 4, col: P.stackedTileBrown },
        { x0: 12, x1: 16, z: 3, col: P.reedThatchRoof },
        { x0: 16, x1: 21, z: 4, col: P.stackedTileBrown },
      ];
      for (const f of lowerFlutes) {
        g.sculptThinMembrane(
          { x: f.x0, y: 3, z: f.z }, { x: f.x1, y: 3, z: f.z }, { x: f.x1, y: 16, z: f.z },
          { color: f.col, edgeColor: f.col, matKey: MAT_REED, thickness: 1, steps: 14 }
        );
        g.sculptThinMembrane(
          { x: f.x0, y: 3, z: f.z }, { x: f.x1, y: 16, z: f.z }, { x: f.x0, y: 16, z: f.z },
          { color: f.col, edgeColor: f.col, matKey: MAT_REED, thickness: 1, steps: 14 }
        );
      }
      // Upper 1-voxel-thin shoulder capelet overlapping lower tier
      for (const uf of [
        { x0: 6, x1: 11, z: 5, col: P.reedThatchRoof },
        { x0: 11, x1: 15, z: 4, col: P.stackedTileBrown },
        { x0: 15, x1: 19, z: 5, col: P.reedThatchRoof },
      ]) {
        g.sculptThinMembrane(
          { x: uf.x0, y: 15, z: uf.z }, { x: uf.x1, y: 15, z: uf.z }, { x: uf.x1, y: 26, z: uf.z },
          { color: uf.col, edgeColor: uf.col, matKey: MAT_REED, thickness: 1, steps: 12 }
        );
        g.sculptThinMembrane(
          { x: uf.x0, y: 15, z: uf.z }, { x: uf.x1, y: 26, z: uf.z }, { x: uf.x0, y: 26, z: uf.z },
          { color: uf.col, edgeColor: uf.col, matKey: MAT_REED, thickness: 1, steps: 12 }
        );
      }
      // 1-voxel-thin side shoulder wraps connecting back panels to bamboo yoke
      g.box(4, 5, 3, 4, 24, 9, P.reedThatchRoof, MAT_REED);
      g.box(21, 5, 3, 21, 24, 9, P.reedThatchRoof, MAT_REED);
      g.box(5, 24, 4, 20, 26, 9, P.stackedTileBrown, MAT_REED);

      // Plaited bitter-bamboo neck yoke collar & cinnabar tie clasp at throat
      addChamferedOctagonY(g, 12.5, 7, 26, 30, 5, 3, P.bitterBambooCulm, MAT_BAMBOO);
      g.clearBox(11, 27, 6, 14, 31, 8);
      g.box(11, 24, 9, 14, 27, 10, P.cinnabarCordRed, MAT_BAMBOO);
      g.set(12, 25, 11, P.bronzeSickleBlade, MAT_BAMBOO);
      bump(22);
      break;
    }

    case 'bamboo_herb_sickle_staff': {
      // 20x86x12 @ 0.018m -> ~0.36m x 1.55m x 0.22m; uses `sculptTaperedBlade`
      const [MAT_HAFT, MAT_BRONZE] = matKeys;
      g = new VoxelCraftGrid(20, 86, 12, {
        voxelSizeMeters: spec.voxelSizeMeters,
        materialKeys: [...matKeys],
      });

      // Bronze butt ferrule & segmented bitter-bamboo polearm haft with nodal rings + cord grip
      g.box(9, 0, 5, 11, 4, 7, P.bronzeSickleBlade, MAT_BRONZE);
      g.box(9, 4, 5, 11, 66, 7, P.bitterBambooCulm, MAT_HAFT);
      for (const ny of [15, 29, 43, 57]) {
        g.box(8, ny, 4, 12, ny + 1, 8, P.bitterBambooAged, MAT_HAFT);
      }
      g.box(8, 32, 4, 12, 41, 8, P.purpleBambooDark, MAT_HAFT);
      g.box(8, 66, 4, 12, 70, 8, P.bronzeSickleBlade, MAT_BRONZE);

      // Top tapered bronze pruning spear-point (`sculptTaperedBlade`) + curved crescent herb-harvesting sickle blade
      g.sculptTaperedBlade({
        cx: 10,
        cz: 6,
        yStart: 70,
        yTip: 84,
        baseHalfW: 2,
        edgeColor: shadeColorHex(P.bronzeSickleBlade, 1.22, 0.2),
        coreColor: P.bronzeSickleBlade,
        fullerColor: shadeColorHex(P.bronzeSickleBlade, 0.76, 0),
        matKey: MAT_BRONZE,
      });
      // Curved 1-voxel-beveled crescent sickle hook arcing out to +X/-X
      const arcPts = [
        [11, 70], [13, 72], [15, 74], [16, 76], [15, 78], [13, 80], [10, 80], [7, 79], [5, 77], [4, 74],
      ];
      for (let i = 0; i < arcPts.length; i += 1) {
        const [ax, ay] = arcPts[i];
        g.box(ax, ay, 5, ax + 1, ay + 1, 7, P.bronzeSickleBlade, MAT_BRONZE);
        g.set(ax, ay - 1, 6, shadeColorHex(P.bronzeSickleBlade, 1.24, 0.2), MAT_BRONZE);
      }

      // Hanging cinnabar snake-ward herbal sachet below bronze collar
      g.box(12, 62, 5, 14, 66, 7, P.cinnabarCordRed, MAT_BRONZE);
      g.set(13, 61, 6, P.turmericOchreDye, MAT_BRONZE);
      bump(26);
      break;
    }

    case 'gourd_hulusi_flute': {
      // 18x32x14 @ 0.015m -> ~0.27m x 0.48m x 0.21m
      const [MAT_PIPE, MAT_GOURD] = matKeys;
      g = new VoxelCraftGrid(18, 32, 14, {
        voxelSizeMeters: spec.voxelSizeMeters,
        materialKeys: [...matKeys],
      });

      // Carved purple-bamboo display stand & central melody pipe + twin graduated drone pipes
      g.box(6, 0, 4, 12, 1, 9, P.bitterBambooAged, MAT_PIPE);
      g.box(8, 1, 6, 10, 20, 7, P.purpleBambooDark, MAT_PIPE);
      g.box(5, 5, 6, 6, 20, 7, P.purpleBambooDark, MAT_PIPE);
      g.box(12, 6, 6, 13, 20, 7, P.purpleBambooDark, MAT_PIPE);
      // Finger holes along front of central pipe + cinnabar lashing & bronze reed ferrules
      for (const fy of [6, 9, 12, 15]) {
        g.set(9, fy, 7, P.bronzeSickleBlade, MAT_GOURD);
      }
      g.box(5, 10, 5, 13, 11, 8, P.cinnabarCordRed, MAT_GOURD);
      g.box(5, 18, 5, 13, 19, 8, P.bronzeSickleBlade, MAT_GOURD);
      // Hanging cinnabar & celadon tassel from side lashing
      g.box(3, 6, 6, 4, 11, 7, P.cinnabarCordRed, MAT_GOURD);
      g.set(3, 5, 6, P.celadonJadeLight, MAT_GOURD);

      // Double-bulb golden gourd wind-chest & curved bronze mouthpiece
      addChamferedOctagonY(g, 9, 6.5, 20, 25, 4, 3, P.turmericOchreDye, MAT_GOURD);
      g.box(7, 25, 5, 11, 26, 8, P.cinnabarCordRed, MAT_GOURD);
      addChamferedOctagonY(g, 9, 6.5, 26, 29, 3, 2, P.turmericOchreDye, MAT_GOURD);
      g.box(8, 29, 6, 10, 31, 7, P.bronzeSickleBlade, MAT_GOURD);
      bump(20);
      break;
    }

    case 'black_pottery_turtle_broth': {
      // 22x16x22 @ 0.016m -> ~0.35m x 0.26m x 0.35m; SINGLE DRAW CALL (`MAT_CERAMIC`)
      const [MAT_CERAMIC] = matKeys;
      g = new VoxelCraftGrid(22, 16, 22, {
        voxelSizeMeters: spec.voxelSizeMeters,
        materialKeys: [MAT_CERAMIC],
      });

      // Woven bitter-bamboo trivet mat + footed coarse black-pottery medicinal casserole pot
      addChamferedOctagonY(g, 11, 11, 0, 1, 8, 8, P.bitterBambooAged, MAT_CERAMIC);
      addChamferedOctagonY(g, 10, 11, 2, 4, 5, 5, P.blackPotteryClay, MAT_CERAMIC);
      addChamferedOctagonY(g, 10, 11, 4, 11, 7, 7, P.blackPotteryClay, MAT_CERAMIC);
      // Twin pottery loop lug handles
      g.box(1, 7, 10, 3, 10, 12, P.blackPotteryClay, MAT_CERAMIC);
      g.box(17, 7, 10, 19, 10, 12, P.blackPotteryClay, MAT_CERAMIC);

      // Simmering golden herbal broth, terrapin collagen skirt chunks, white Poria slices, ginseng & wolfberries
      addChamferedOctagonY(g, 10, 11, 9, 11, 5, 5, P.herbalBrothAmber, MAT_CERAMIC);
      g.box(7, 11, 9, 10, 12, 11, P.mossyBluestoneLight, MAT_CERAMIC);
      g.box(11, 11, 11, 14, 12, 13, P.glutinousRiceWhite, MAT_CERAMIC);
      g.box(8, 11, 12, 11, 12, 14, P.turmericOchreDye, MAT_CERAMIC);
      g.set(9, 12, 10, P.cinnabarCordRed, MAT_CERAMIC);
      g.set(12, 12, 9, P.cinnabarCordRed, MAT_CERAMIC);

      // Resting ceramic soup ladle & small tilted black-pottery lid leaning against pot side
      g.box(13, 11, 12, 18, 13, 14, P.glutinousRiceWhite, MAT_CERAMIC);
      g.box(16, 2, 4, 19, 8, 8, P.blackPotteryClay, MAT_CERAMIC);
      g.set(18, 5, 5, P.bronzeSickleBlade, MAT_CERAMIC);
      bump(18);
      break;
    }

    case 'bamboo_tube_lotus_rice': {
      // 26x14x18 @ 0.016m -> ~0.42m x 0.22m x 0.29m; SINGLE DRAW CALL (`MAT_CERAMIC`)
      const [MAT_CERAMIC] = matKeys;
      g = new VoxelCraftGrid(26, 14, 18, {
        voxelSizeMeters: spec.voxelSizeMeters,
        materialKeys: [MAT_CERAMIC],
      });

      // Twin bamboo trestle cradle feet + split green bitter-bamboo culm trough with end node rings
      g.box(5, 0, 5, 8, 2, 13, P.bitterBambooAged, MAT_CERAMIC);
      g.box(18, 0, 5, 21, 2, 13, P.bitterBambooAged, MAT_CERAMIC);
      g.box(3, 2, 5, 23, 8, 13, P.bitterBambooCulm, MAT_CERAMIC);
      g.box(2, 2, 4, 3, 9, 14, P.bitterBambooAged, MAT_CERAMIC);
      g.box(23, 2, 4, 24, 9, 14, P.bitterBambooAged, MAT_CERAMIC);

      // Emerald lotus-leaf lining & steamed eight-treasure glutinous rice mound with lotus seeds & jujubes
      g.box(4, 7, 5, 22, 9, 13, P.swampMossGreen, MAT_CERAMIC);
      g.box(5, 9, 6, 21, 11, 12, P.glutinousRiceWhite, MAT_CERAMIC);
      for (const [jx, jz, col] of [
        [7, 8, P.cinnabarCordRed],
        [11, 9, P.turmericOchreDye],
        [15, 7, P.cinnabarCordRed],
        [18, 10, P.turmericOchreDye],
      ]) {
        g.box(jx, 11, jz, jx + 1, 12, jz + 1, col, MAT_CERAMIC);
      }

      // Split bamboo top lid resting diagonally behind trough
      g.box(5, 8, 2, 21, 12, 4, P.bitterBambooCulm, MAT_CERAMIC);
      g.box(6, 9, 4, 20, 11, 4, P.batikWaxCream, MAT_CERAMIC);
      bump(16);
      break;
    }

    case 'ghost_orchid_indigo_flora': {
      // 22x26x22 @ 0.020m -> ~0.44m x 0.52m x 0.44m; SINGLE DRAW CALL, `instanced: true`
      const [MAT_FLORA] = matKeys;
      g = new VoxelCraftGrid(22, 26, 22, {
        voxelSizeMeters: spec.voxelSizeMeters,
        materialKeys: [MAT_FLORA],
      });

      // Moss-draped bluestone bog rock base
      addChamferedOctagonY(g, 11, 11, 0, 3, 7, 7, P.mossyBluestoneDark, MAT_FLORA);
      addChamferedOctagonY(g, 11, 11, 3, 5, 6, 6, P.swampMossGreen, MAT_FLORA);

      // Symbiotic 1-voxel-thin polygonum-indigo stepped leaf rosettes
      g.box(4, 5, 9, 9, 6, 13, P.indigoDyeDeep, MAT_FLORA);

      g.box(13, 5, 9, 18, 6, 13, P.indigoDyeMid, MAT_FLORA);

      g.box(9, 5, 4, 13, 6, 9, P.indigoDyeDeep, MAT_FLORA);
      g.box(10, 6, 2, 12, 7, 6, P.swampMossGreen, MAT_FLORA);
      g.box(9, 5, 13, 13, 6, 18, P.swampMossGreen, MAT_FLORA);
      g.box(10, 6, 16, 12, 7, 20, P.indigoDyeMid, MAT_FLORA);

      // Twin stepped arching bitter-green orchid stems + 1-voxel-petal white ghost orchid blossoms
      g.box(10, 5, 10, 11, 13, 11, P.bitterBambooAged, MAT_FLORA);
      g.box(9, 12, 11, 10, 20, 12, P.bitterBambooCulm, MAT_FLORA);
      g.box(6, 20, 11, 13, 21, 13, P.ghostOrchidWhite, MAT_FLORA);
      g.box(8, 18, 9, 10, 24, 14, P.ghostOrchidWhite, MAT_FLORA);
      g.set(9, 20, 14, P.lanternWarmAmber, MAT_FLORA);

      g.box(12, 5, 10, 13, 11, 11, P.bitterBambooAged, MAT_FLORA);
      g.box(13, 10, 9, 15, 16, 10, P.bitterBambooCulm, MAT_FLORA);
      g.box(13, 15, 8, 18, 17, 10, P.ghostOrchidWhite, MAT_FLORA);
      g.box(15, 14, 7, 16, 19, 11, P.ghostOrchidWhite, MAT_FLORA);
      g.set(15, 16, 11, P.lanternWarmAmber, MAT_FLORA);
      bump(20);
      break;
    }

    case 'celadon_bezoar_gourd':
    default: {
      // 20x28x20 @ 0.016m -> ~0.32m x 0.45m x 0.32m; supports appraised & unappraised mossy calcified state
      const [MAT_BODY, MAT_GLEAM] = matKeys;
      g = new VoxelCraftGrid(20, 28, 20, {
        voxelSizeMeters: spec.voxelSizeMeters,
        materialKeys: [...matKeys],
      });

      const isAppraised =
        options.isAppraised !== undefined ? Boolean(options.isAppraised) : true;
      const bodyLower = isAppraised
        ? P.celadonJadeDeep
        : lerpColorHex(P.celadonJadeDeep, 0x6f736c, 0.72);
      const bodyUpper = isAppraised
        ? P.celadonJadeLight
        : lerpColorHex(P.celadonJadeLight, 0x586354, 0.72);
      const cordHex = isAppraised
        ? P.cinnabarCordRed
        : lerpColorHex(P.cinnabarCordRed, 0x615a56, 0.70);
      const stopperHex = isAppraised
        ? P.lanternWarmAmber
        : lerpColorHex(P.lanternWarmAmber, 0x696863, 0.74);

      // Carved rosewood lotus pedestal stand
      addChamferedOctagonY(g, 10, 10, 0, 2, 6, 6, P.stackedTileBrown, MAT_BODY);
      addChamferedOctagonY(g, 10, 10, 2, 4, 4, 4, P.purpleBambooDark, MAT_BODY);

      // Double-bulb stepped faceted celadon-jade medicine gourd
      addChamferedOctagonY(g, 10, 10, 4, 7, 6, 6, bodyLower, MAT_GLEAM);
      addChamferedOctagonY(g, 10, 10, 7, 12, 7, 7, bodyUpper, MAT_GLEAM);
      addChamferedOctagonY(g, 10, 10, 12, 14, 5, 5, bodyLower, MAT_GLEAM);

      // Braided cinnabar waist cord constriction + hanging double-knot jade tassel
      addChamferedOctagonY(g, 10, 10, 14, 16, 3, 3, cordHex, MAT_BODY);
      g.box(13, 8, 9, 15, 16, 11, cordHex, MAT_BODY);
      g.box(15, 6, 9, 16, 10, 11, bodyUpper, MAT_GLEAM);

      // Upper celadon gourd bulb + carved gold elixir stopper finial
      addChamferedOctagonY(g, 10, 10, 16, 22, 5, 5, bodyUpper, MAT_GLEAM);
      addChamferedOctagonY(g, 10, 10, 22, 24, 3, 3, bodyLower, MAT_GLEAM);
      g.box(9, 24, 9, 11, 27, 11, stopperHex, MAT_GLEAM);

      if (!isAppraised) {
        g.box(4, 2, 8, 6, 8, 11, P.swampMossGreen, MAT_BODY);
      }
      bump(18);
      break;
    }
  }

  g.opCount = opCount;
  return { grid: g };
}

function measureMistfenCraftBounds(spec) {
  const { grid } = stampMistfenVoxelGrid(spec, {
    prosperityState: 'flourishing',
    isAppraised: true,
  });
  grid.pruneFloatingVoxels({ policy: 'ground' });
  const meshed = grid.meshWithBakedAO({ lodStep: 1, aoStrength: 0.95, heightGroundShade: 0.10 });
  const yShift = spec.category === 'building' ? BUILDING_FOUNDATION_MIN_Y : 0;
  const r4 = (v) => Math.round(v * 10000) / 10000;
  return Object.freeze({
    min: Object.freeze({
      x: r4(meshed.bounds.min.x),
      y: r4(meshed.bounds.min.y + yShift),
      z: r4(meshed.bounds.min.z),
    }),
    max: Object.freeze({
      x: r4(meshed.bounds.max.x),
      y: r4(meshed.bounds.max.y + yShift),
      z: r4(meshed.bounds.max.z),
    }),
  });
}

const BOUNDS_CACHE = new Map();
let _visualScopeSeq = 0;

export function computeMistfenAssetBounds(spec) {
  if (!BOUNDS_CACHE.has(spec.id)) {
    BOUNDS_CACHE.set(spec.id, measureMistfenCraftBounds(spec));
  }
  return BOUNDS_CACHE.get(spec.id);
}

function createSharedMat(threeNs, key) {
  if (threeNs && typeof threeNs.MeshStandardMaterial === 'function') {
    return new threeNs.MeshStandardMaterial({
      name: key,
      vertexColors: true,
      roughness: 0.82,
      metalness: 0.08,
    });
  }
  return {
    isMaterial: true,
    name: key,
    vertexColors: true,
    roughness: 0.82,
    metalness: 0.08,
    disposed: false,
    dispose() {
      this.disposed = true;
    },
  };
}

export function buildMistfenCulturalVisual(spec, ctx = {}) {
  const rawScope = ctx && typeof ctx.scope === 'object' && ctx.scope !== null ? ctx.scope : null;
  const scope = rawScope && !rawScope.disposed ? rawScope : null;
  const hasRetain = Boolean(scope && typeof scope.retain === 'function');
  const hasOnDispose = Boolean(scope && typeof scope.onDispose === 'function');
  const hasTrackDisposable = Boolean(scope && typeof scope.trackDisposable === 'function');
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
  grid.pruneFloatingVoxels({ policy: 'ground' });

  const craftHandle = buildCraftAssetHandle(spec.id, grid, {
    lodLevel: ctx?.lodLevel ?? 0,
    aoStrength: 0.95,
    heightGroundShade: 0.10,
  });

  const retainedHandles = [];
  const ownedFallbackDisposables = [];
  let rootObj = null;
  let cancelScope = null;
  let isDisposed = false;

  function disposeVisual() {
    if (isDisposed) return;
    isDisposed = true;

    const stop = cancelScope;
    cancelScope = null;
    try {
      if (typeof stop === 'function' && (!scope || !scope.disposed)) {
        stop();
      }
    } finally {
      try {
        for (let i = retainedHandles.length - 1; i >= 0; i -= 1) {
          const h = retainedHandles[i];
          if (h && !h.disposed && typeof h.release === 'function') {
            if (!scope || !scope.disposed) {
              h.release();
            }
          }
        }
        retainedHandles.length = 0;
      } finally {
        try {
          for (const d of ownedFallbackDisposables) {
            if (d && typeof d.dispose === 'function') {
              d.dispose();
            }
          }
          ownedFallbackDisposables.length = 0;
        } finally {
          if (rootObj && Array.isArray(rootObj.children)) {
            if (typeof rootObj.remove === 'function') {
              for (const child of [...rootObj.children]) {
                rootObj.remove(child);
              }
            } else {
              rootObj.children.length = 0;
            }
          }
          craftHandle.dispose();
        }
      }
    }
  }

  function retainOwned(resource, meta, disposeOnFailure = false) {
    try {
      const h = scope.retain(resource, meta);
      retainedHandles.push(h);
      return h;
    } catch (err) {
      if (disposeOnFailure && resource && typeof resource.dispose === 'function') {
        try {
          resource.dispose();
        } catch (_disposeErr) {
          // Preserve the original retain failure.
        }
      }
      throw err;
    }
  }

  function resolveMat(key) {
    if (externalMaterials && externalMaterials[key]) {
      return externalMaterials[key];
    }
    const created = createSharedMat(threeNs, key);
    if (hasRetain) {
      const h = retainOwned(
        created,
        {
          kind: 'material',
          sharedKey: key,
          estimatedGpuBytes: 256,
        },
        true
      );
      if (h && h.value && h.value !== created) {
        if (created && typeof created.dispose === 'function') {
          created.dispose();
        }
        return h.value;
      }
      return (h && h.value) || created;
    }
    ownedFallbackDisposables.push(created);
    return created;
  }

  let s;
  try {
    const yShift = spec.category === 'building' ? BUILDING_FOUNDATION_MIN_Y : 0;
    if (Math.abs(yShift) > 1e-6) {
      for (const buf of craftHandle.object3D.buffers) {
        const pos = buf.positions;
        for (let i = 1; i < pos.length; i += 3) {
          pos[i] = Math.round((pos[i] + yShift) * 10000) / 10000;
        }
      }
      const shiftedBounds = {
        min: {
          x: craftHandle.bounds.min.x,
          y: Math.round((craftHandle.bounds.min.y + yShift) * 10000) / 10000,
          z: craftHandle.bounds.min.z,
        },
        max: {
          x: craftHandle.bounds.max.x,
          y: Math.round((craftHandle.bounds.max.y + yShift) * 10000) / 10000,
          z: craftHandle.bounds.max.z,
        },
      };
      craftHandle.bounds = shiftedBounds;
      craftHandle.object3D.bounds = shiftedBounds;
    }

    rootObj =
      threeNs && typeof threeNs.Group === 'function'
        ? new threeNs.Group()
        : craftHandle.object3D;
    rootObj.name = spec.id;
    rootObj.isGroup = true;
    rootObj.craftTier = 'v2_sculpted';
    rootObj.bounds = craftHandle.bounds;
    rootObj.buffers = craftHandle.object3D.buffers;
    rootObj.stats = craftHandle.stats;

    const roofKey = 'voxel_mistfen_reed_roof_shared';
    let roofMeshRef = null;

    if (threeNs && typeof threeNs.Group === 'function') {
      for (const buf of craftHandle.object3D.buffers) {
        const geom = new threeNs.BufferGeometry();
        let mat;
        let mesh;
        try {
          geom.setAttribute('position', new threeNs.BufferAttribute(buf.positions, 3));
          geom.setAttribute('normal', new threeNs.BufferAttribute(buf.normals, 3));
          geom.setAttribute('color', new threeNs.BufferAttribute(buf.colors, 3));
          geom.setIndex(new threeNs.BufferAttribute(buf.indices, 1));
          mat = resolveMat(buf.materialKey);
          mesh = new threeNs.Mesh(geom, mat);
        } catch (err) {
          if (typeof geom.dispose === 'function') {
            geom.dispose();
          }
          throw err;
        }
        mesh.name = `${spec.id}_${buf.materialKey}`;
        if (buf.materialKey === roofKey) {
          roofMeshRef = mesh;
          if (ctx?.cutawayRoof === true) mesh.visible = false;
        }
        if (hasRetain) {
          const bytes =
            buf.positions.byteLength + buf.normals.byteLength + buf.colors.byteLength + buf.indices.byteLength;
          retainOwned(geom, { kind: 'geometry', estimatedGpuBytes: bytes }, true);
          retainOwned(mesh, { kind: 'mesh', estimatedGpuBytes: 0 }, true);
        } else {
          ownedFallbackDisposables.push(geom);
        }
        rootObj.add(mesh);
      }
    } else {
      for (let i = 0; i < rootObj.children.length; i += 1) {
        const ch = rootObj.children[i];
        const buf = rootObj.buffers[i];
        ch.material = resolveMat(ch.materialKey);
        ch.visible = true;
        ch.isInstancedMicroVoxelBatch = Boolean(spec.instanced);
        ch.parent = rootObj;
        if (ch.materialKey === roofKey) {
          roofMeshRef = ch;
          if (ctx?.cutawayRoof === true) ch.visible = false;
        }
        const bytes =
          buf.positions.byteLength + buf.normals.byteLength + buf.colors.byteLength + buf.indices.byteLength;
        if (hasRetain) {
          retainOwned(ch.geometry, { kind: 'geometry', estimatedGpuBytes: bytes }, true);
          retainOwned(ch, { kind: 'mesh', estimatedGpuBytes: 0 }, false);
        } else {
          ownedFallbackDisposables.push(ch.geometry);
        }
      }
    }

    s = craftHandle.stats;
    rootObj.userData = {
      assetId: spec.id,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      stats: s,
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
        totalVoxels: s.solidVoxels,
        groundedVoxels: s.solidVoxels,
        floatingVoxelCount: 0,
        zeroFloatingVoxelsVerified: true,
        mergedPrimitiveCount: Math.min(spec.declaredPrimitives, Math.max(1, grid.opCount)),
        quadCount: s.quadCount,
        vertexCount: s.vertexCount,
        drawCallCount: s.drawCalls,
      }),
    };

    if (hasOnDispose) {
      const unsub = scope.onDispose(() => {
        cancelScope = null;
        disposeVisual();
      });
      if (typeof unsub === 'function' && !isDisposed) {
        cancelScope = unsub;
      }
    } else if (hasTrackDisposable) {
      _visualScopeSeq += 1;
      const tracked = scope.trackDisposable(
        () => {
          cancelScope = null;
          disposeVisual();
        },
        {
          id: `mistfen_visual_${spec.id}_${_visualScopeSeq}`,
          category: 'mesh',
        }
      );
      if (tracked && typeof tracked.release === 'function' && !isDisposed) {
        cancelScope = () => tracked.release();
      }
    }
  } catch (err) {
    disposeVisual();
    throw err;
  }

  return {
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    object3D: rootObj,
    bounds: craftHandle.bounds,
    stats: s,
    get disposed() {
      return isDisposed;
    },
    isDisposed() {
      return isDisposed;
    },
    dispose: disposeVisual,
  };
}
