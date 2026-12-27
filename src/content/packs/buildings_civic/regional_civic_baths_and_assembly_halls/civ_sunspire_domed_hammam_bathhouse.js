/**
 * @file src/content/packs/buildings_civic/regional_civic_baths_and_assembly_halls/civ_sunspire_domed_hammam_bathhouse.js
 * Sunspire Domed Hammam Bathhouse (`amber_canyon_badlands`, `sunspire_sultanate`).
 *
 * Sculpted at VS = 0.05m (7.40m W x 6.80m H x 6.20m D -> 148 x 136 x 124 vox occupied):
 * - Warm honey-sandstone and lime-plaster desert public bathhouse on stepped mosaic apron
 * - Triple ribbed turquoise-glazed and sandstone cupolas with pierced starlight oculus domes
 *   and crescent brass finials crowning exact 6.80m peak
 * - Front triple horseshoe portico arcade with alternating cream/terracotta ablaq voussoirs
 *   and unobstructed 1.60m central archway (x = 60..91, y = 6..48)
 * - Glowing brass bracket wall sconces (`emissive_rune`), cedar mashrabiya lattice windows,
 *   and projecting cedar roof-beam tails (`endgrain`)
 * - Dry turquoise-tiled sunken octagonal plunge basin + courtyard ablution trough
 *   (`dryShell: true, closedShell: true, initialMass: 0, forbidStaticWater: true`)
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBeam6,
  drawHangingLantern,
  drawWallBanner,
  drawWallSconce,
  drawWindowX,
  drawWindowZ,
  fillBox,
  fillCylinder,
  fillOctagon,
  finishCivicHallHandle,
  hash2,
  makeToneNoise,
  pinFootprintBounds,
} from './civic_hall_helpers.js';

export const entryId = 'civ_sunspire_domed_hammam_bathhouse';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'amber_canyon_badlands';
export const CANONICAL_SUB_BIOME_ID = 'amber_canyon_badlands';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'sunspire_sultanate';
export const DOOR_CLEAR_WIDTH_M = 1.6; // 32 vox unobstructed central horseshoe archway (x = 60..91)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'glaze',
  'tile',
  'timber',
  'endgrain',
  'brass',
  'iron',
  'fabric',
  'sand',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'basin_hammam_plunge_pool',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 0.0, y: 0.35, z: -0.55 }),
    rimY: 0.55,
    capacityLiters: 2450,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
  Object.freeze({
    id: 'basin_hammam_ablution_trough',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 2.05, y: 0.45, z: 2.0 }),
    rimY: 0.65,
    capacityLiters: 420,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
]);

/**
 * Ribbed bulbous turquoise-and-sandstone Islamic/desert cupola with pierced starlight oculus
 * apertures, brass lantern collar, and 2-vox thick crescent spire finial.
 */
function drawRibbedCupola(
  g,
  cx,
  cz,
  drumBaseY,
  drumH,
  drumR,
  domeH,
  domeR,
  ribs,
  creamFn,
  turqFn,
  darkTurqFn,
  brassFn,
  glowFn,
  peakCapY,
  withCrescent = true
) {
  // Stepped octagonal drum collar
  fillOctagon(g, cx, cz, drumBaseY, drumBaseY + 2, drumR + 2, creamFn, 'ashlar', Math.max(2, drumR - 4));
  fillOctagon(g, cx, cz, drumBaseY + 3, drumBaseY + drumH, drumR, creamFn, 'ashlar', Math.max(2, drumR - 3));
  // Turquoise glazed frieze band around upper drum
  fillOctagon(g, cx, cz, drumBaseY + drumH - 4, drumBaseY + drumH - 2, drumR + 0.5, turqFn, 'glaze', Math.max(2, drumR - 2));
  fillOctagon(g, cx, cz, drumBaseY + drumH - 1, drumBaseY + drumH + 1, drumR + 1.5, creamFn, 'ashlar', Math.max(2, drumR - 3));

  // Clerestory glowing arched drum lancets on 8 faces
  const winY0 = drumBaseY + 4;
  const winY1 = drumBaseY + drumH - 5;
  if (winY1 >= winY0 + 2) {
    for (let i = 0; i < 8; i += 1) {
      const ang = (i * Math.PI) / 4;
      const wx = Math.round(cx + Math.cos(ang) * drumR);
      const wz = Math.round(cz + Math.sin(ang) * drumR);
      const ix = Math.round(cx + Math.cos(ang) * (drumR - 2.2));
      const iz = Math.round(cz + Math.sin(ang) * (drumR - 2.2));
      const tx = -Math.sin(ang);
      const tz = Math.cos(ang);
      for (let y = winY0; y <= winY1; y += 1) {
        for (let t = -1; t <= 1; t += 1) {
          const px = Math.round(wx + tx * t);
          const pz = Math.round(wz + tz * t);
          const qx = Math.round(ix + tx * t);
          const qz = Math.round(iz + tz * t);
          if (g.inBounds(px, y, pz)) g.clear(px, y, pz);
          if (g.inBounds(qx, y, qz)) g.set(qx, y, qz, glowFn(qx, y, qz), 'emissive_rune');
        }
      }
      // Brass frame top/bottom sill anchored radially into drum wall (6-connected)
      for (let t = -2; t <= 2; t += 1) {
        const bx = Math.round(wx + tx * t);
        const bz = Math.round(wz + tz * t);
        const ibx = Math.round(wx - Math.cos(ang) * 0.9 + tx * t);
        const ibz = Math.round(wz - Math.sin(ang) * 0.9 + tz * t);
        for (const [qx, qz] of [[bx, bz], [ibx, ibz]]) {
          if (g.inBounds(qx, winY0 - 1, qz)) g.set(qx, winY0 - 1, qz, brassFn(qx, winY0 - 1, qz), 'brass');
          if (g.inBounds(qx, winY1 + 1, qz)) g.set(qx, winY1 + 1, qz, brassFn(qx, winY1 + 1, qz), 'brass');
        }
        if (g.inBounds(bx, winY0 - 1, ibz)) g.set(bx, winY0 - 1, ibz, brassFn(bx, winY0 - 1, ibz), 'brass');
        if (g.inBounds(bx, winY1 + 1, ibz)) g.set(bx, winY1 + 1, ibz, brassFn(bx, winY1 + 1, ibz), 'brass');
      }
    }
  }

  // Hollow bulbous ribbed cupola shell with starlight oculus apertures
  const domeStartY = drumBaseY + drumH + 1;
  const maxIR = Math.ceil(domeR + 2);
  for (let dy = 0; dy <= domeH; dy += 1) {
    const t = dy / domeH;
    // Slight Moorish horseshoe swell at t ~ 0.18 tapering smoothly to pointed crown
    const swell = Math.sin(Math.pow(t, 0.72) * Math.PI * 0.52);
    const bulb = Math.sin(t * Math.PI) * 0.12;
    const outerR = Math.max(2.2, (domeR * (1 - Math.pow(t, 1.55)) + domeR * 0.22 * swell) * (1 + bulb));
    const innerR = Math.max(0, outerR - 3.0);
    const y = domeStartY + dy;

    for (let dz = -maxIR; dz <= maxIR; dz += 1) {
      for (let dx = -maxIR; dx <= maxIR; dx += 1) {
        const d = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const ribWave = Math.cos(ang * ribs);
        const isRib = ribWave > 0.78;
        const isFluteAccent = ribWave < -0.7;
        const maxShellR = isRib ? outerR + 1.1 : outerR + 0.35;
        if (d > maxShellR || d < innerR) continue;
        const px = Math.round(cx + dx);
        const pz = Math.round(cz + dz);
        if (!g.inBounds(px, y, pz)) continue;

        // Pierced starlight oculus rings at t ~ 0.35 and t ~ 0.62 centered inside gores
        const inOculusBandA = t >= 0.31 && t <= 0.43;
        const inOculusBandB = t >= 0.57 && t <= 0.67;
        const isGoreMid = Math.abs(Math.sin(ang * ribs * 0.5)) > 0.92;
        if ((inOculusBandA || inOculusBandB) && isGoreMid && d >= outerR - 2.6) {
          if (d >= outerR - 1.2) {
            // Brass oculus rim collar
            const rimY = inOculusBandA ? Math.abs(t - 0.37) : Math.abs(t - 0.62);
            if (rimY > 0.032) {
              g.set(px, y, pz, brassFn(px, y, pz), 'brass');
            } else {
              g.set(px, y, pz, glowFn(px, y, pz), 'emissive_rune');
            }
          } else {
            g.set(px, y, pz, glowFn(px, y, pz), 'emissive_rune');
          }
          continue;
        }

        if (isRib) {
          g.set(px, y, pz, creamFn(px, y, pz), 'ashlar');
        } else {
          g.set(px, y, pz, isFluteAccent ? darkTurqFn(px, y, pz) : turqFn(px, y, pz), 'glaze');
        }
      }
    }
  }

  // Crown lantern ring & brass finial (2x2 thick to survive LOD1 pooling cleanly)
  const capBaseY = domeStartY + domeH - 1;
  fillCylinder(g, cx, cz, capBaseY, capBaseY + 2, 4.2, brassFn, 'brass');
  fillCylinder(g, cx, cz, capBaseY + 3, capBaseY + 4, 2.8, glowFn, 'emissive_rune');
  fillCylinder(g, cx, cz, capBaseY + 5, capBaseY + 6, 3.4, brassFn, 'brass');

  const fx = Math.floor(cx);
  const fz = Math.floor(cz);
  fillBox(g, fx, capBaseY + 6, fz, fx + 1, peakCapY, fz + 1, brassFn, 'brass');

  if (withCrescent) {
    // Stacked brass alem orbs along spire
    fillBox(g, fx - 1, capBaseY + 7, fz - 1, fx + 2, capBaseY + 9, fz + 2, brassFn, 'brass');
    fillBox(g, fx - 1, peakCapY - 6, fz - 1, fx + 2, peakCapY - 4, fz + 2, brassFn, 'brass');
    // Proud crescent horns crowning exact peakCapY (2-vox thick!)
    drawBeam6(g, fx - 3, peakCapY - 2, fz, fx - 2, peakCapY - 1, fz, brassFn, 'brass', 1, 1, 1);
    drawBeam6(g, fx + 2, peakCapY - 2, fz, fx + 3, peakCapY - 1, fz, brassFn, 'brass', 1, 1, 1);
    fillBox(g, fx - 3, peakCapY - 3, fz, fx + 4, peakCapY - 2, fz + 1, brassFn, 'brass');
    fillBox(g, fx, peakCapY - 1, fz, fx + 1, peakCapY, fz + 1, brassFn, 'brass');
  } else {
    fillBox(g, fx - 1, peakCapY - 3, fz - 1, fx + 2, peakCapY - 1, fz + 2, brassFn, 'brass');
    fillBox(g, fx, peakCapY - 1, fz, fx + 1, peakCapY, fz + 1, brassFn, 'brass');
  }
}

/**
 * Carve a striped alternating cream/terracotta horseshoe arch opening through Z wall.
 */
function carveHorseshoeArchZ(g, cx, archBaseY, springY, archR, z0, z1, creamFn, terraFn, brassFn, frameDepth = 2) {
  const zLo = Math.min(z0, z1);
  const zHi = Math.max(z0, z1);
  const outerR = archR + 4.4;
  const innerR = archR;
  const stemHalf = Math.floor(archR * 0.84);

  // Clear interior horseshoe opening cleanly
  for (let y = archBaseY; y <= Math.ceil(springY + archR + 0.5); y += 1) {
    for (let x = Math.floor(cx - archR - 1); x <= Math.ceil(cx + archR + 1); x += 1) {
      const dx = Math.abs(x - cx);
      if (y < springY) {
        if (dx <= stemHalf) {
          for (let z = zLo; z <= zHi; z += 1) g.clear(x, y, z);
        }
      } else {
        const dy = y - springY;
        if (dx * dx + dy * dy <= innerR * innerR + 0.5) {
          for (let z = zLo; z <= zHi; z += 1) g.clear(x, y, z);
        }
      }
    }
  }

  // Alternating ablaq striped horseshoe voussoirs projecting proud forward
  const fLo = zLo - 1;
  const fHi = zHi + frameDepth;
  for (let y = archBaseY; y <= Math.ceil(springY + outerR + 1); y += 1) {
    for (let x = Math.floor(cx - outerR - 1); x <= Math.ceil(cx + outerR + 1); x += 1) {
      const dx = x - cx;
      const adx = Math.abs(dx);
      if (y < springY) {
        if (adx > stemHalf && adx <= stemHalf + 4) {
          const isStripe = Math.floor((y - archBaseY) / 4) % 2 === 0;
          fillBox(g, x, y, fLo, x, y, fHi, isStripe ? terraFn : creamFn, isStripe ? 'tile' : 'ashlar');
        }
      } else {
        const dy = y - springY;
        const dist = Math.hypot(dx, dy);
        if (dist >= innerR && dist <= outerR) {
          const ang = Math.atan2(dy, dx);
          const wedgeIdx = Math.floor(((ang + Math.PI) / Math.PI) * 11);
          const isKey = Math.abs(dx) <= 1.8 && y >= springY + innerR - 0.5;
          const isTerra = wedgeIdx % 2 === 1;
          fillBox(
            g,
            x,
            y,
            fLo,
            x,
            y,
            isKey ? fHi + 1 : fHi,
            isKey ? brassFn : isTerra ? terraFn : creamFn,
            isKey ? 'brass' : isTerra ? 'tile' : 'ashlar'
          );
        }
      }
    }
  }
}

/**
 * Carved cedar mashrabiya screened window backed by glowing warm amber emissive core.
 */
function drawMashrabiyaWindowZ(g, wx0, wx1, wy0, wy1, wallZ, dir, cedarFn, creamFn, turqFn, glowFn) {
  const backZ = wallZ - dir * 3;
  const zLo = Math.min(wallZ, backZ);
  const zHi = Math.max(wallZ, backZ);
  g.clearBox(wx0, wy0, zLo, wx1, wy1, zHi);
  fillBox(g, wx0 - 2, wy0 - 2, zLo, wx1 + 2, wy0 - 1, wallZ + dir * 2, creamFn, 'ashlar');
  fillBox(g, wx0 - 2, wy1 + 1, zLo, wx1 + 2, wy1 + 2, wallZ + dir * 2, turqFn, 'glaze');
  fillBox(g, wx0 - 2, wy0, zLo, wx0 - 1, wy1, wallZ + dir, creamFn, 'ashlar');
  fillBox(g, wx1 + 1, wy0, zLo, wx1 + 2, wy1, wallZ + dir, creamFn, 'ashlar');
  // Grounded luminous interior pane directly on sill
  fillBox(g, wx0, wy0 - 1, backZ, wx1, wy0 - 1, backZ, creamFn, 'ashlar');
  fillBox(g, wx0, wy0, backZ, wx1, wy1, backZ, glowFn, 'emissive_rune');
  // Interlocking cedar lattice screen bars (2-vox crisp spacing)
  for (let x = wx0; x <= wx1; x += 4) {
    fillBox(g, x, wy0, wallZ, Math.min(wx1, x + 1), wy1, wallZ, cedarFn, 'timber');
  }
  for (let y = wy0; y <= wy1; y += 4) {
    fillBox(g, wx0, y, wallZ, wx1, Math.min(wy1, y + 1), wallZ, cedarFn, 'timber');
  }
}

function buildGrid() {
  // Exact even-odd aligned grid: occupied x: 2..149 (7.40m), y: 0..135 (6.80m), z: 2..125 (6.20m)
  const g = new VoxelCraftGrid(152, 140, 128, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });
  const cx = 75.5;
  const czMain = 55.5;

  // Regional desert hammam palette (ALL paint() presets strictly canonical!)
  const sandstoneXY = paint('ashlar', 0xd8b582, { plane: 'xy', courseH: 5, blockW: 12, variance: 0.08 });
  const sandstoneZY = paint('ashlar', 0xd4b07d, { plane: 'zy', courseH: 5, blockW: 12, variance: 0.08 });
  const sandstoneXZ = paint('ashlar', 0xdcb988, { plane: 'xz', blockW: 10, blockD: 10, variance: 0.07 });
  const creamStoneFn = paint('ashlar', 0xebd7b2, { plane: 'xy', courseH: 4, blockW: 10, variance: 0.06 });
  const darkBaseFn = paint('ashlar', 0x8e6b48, { plane: 'xy', courseH: 4, blockW: 12, variance: 0.08 });
  const plasterXY = paint('plaster', 0xf0dec0, { plane: 'xy', variance: 0.06 });
  const plasterZY = paint('plaster', 0xe8d5b6, { plane: 'zy', variance: 0.06 });
  const turqTileFn = paint('glaze', 0x1e9ea8, { variance: 0.09 });
  const deepTurqFn = paint('glaze', 0x127380, { variance: 0.08 });
  const paleTurqFn = paint('glaze', 0x45bec4, { variance: 0.08 });
  const terraTileFn = paint('tile', 0xb65232, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.08 });
  const terraRoofFn = paint('tile', 0xa64a2e, { plane: 'xz', courseH: 4, blockW: 8, variance: 0.08 });
  const cedarFn = paint('timber', 0x5c3621, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.08 });
  const endgrainFn = paint('endgrain', 0x8c5938, { variance: 0.09 });
  const brassFn = paint('metal', 0xd7a844, { variance: 0.09 });
  const ironFn = paint('metal', 0x3b3835, { variance: 0.08 });
  const saffronClothFn = paint('silk', 0xd4832c, { variance: 0.07 });
  const indigoClothFn = paint('silk', 0x26486e, { variance: 0.07 });
  const sandFn = makeToneNoise(0xd8bc8b, 0xc39e68, 71, 2);
  const glowFn = (x, y, z) => lerpColorHex(0xffb547, 0xffe49c, hash2(x >> 1, y + z, 97));

  // 1. Desert sand apron & stepped stone mosaic forecourt (minY === 0)
  fillBox(g, 4, 0, 4, 147, 1, 123, sandFn, 'sand');
  fillBox(g, 10, 0, 10, 141, 3, 118, sandstoneXZ, 'ashlar');
  fillBox(g, 12, 4, 12, 139, 5, 116, creamStoneFn, 'ashlar');
  // Decorative turquoise-and-terracotta plaza mosaic strip framing the portico entry
  for (let x = 22; x <= 129; x += 6) {
    const isTurq = Math.floor(x / 6) % 2 === 0;
    fillBox(g, x, 5, 110, Math.min(129, x + 5), 5, 113, isTurq ? turqTileFn : terraRoofFn, isTurq ? 'glaze' : 'tile');
  }
  // Continuous desert sandstone kerb edges flush to exact even-odd bounds x:2..149, z:2..125
  fillBox(g, 2, 0, 44, 3, 1, 82, darkBaseFn, 'stone');
  fillBox(g, 148, 0, 44, 149, 1, 82, darkBaseFn, 'stone');
  fillBox(g, 52, 0, 2, 99, 1, 3, darkBaseFn, 'stone');
  fillBox(g, 52, 0, 124, 99, 1, 125, darkBaseFn, 'stone');
  // Cardinal ground pins hitting exact occupied bounds x:2..149, z:2..125 at y=0..1
  pinFootprintBounds(g, 2, 149, 2, 125, cx, 63.5, darkBaseFn, 'stone');
  // Low stone corner boundary bollards (grounding outer terrace corners)
  for (const [bx, bz] of [[8, 12], [142, 12], [8, 118], [142, 118]]) {
    fillBox(g, bx - 1, 0, bz - 1, bx + 2, 11, bz + 2, sandstoneXY, 'ashlar');
    fillBox(g, bx - 2, 12, bz - 2, bx + 3, 13, bz + 3, creamStoneFn, 'ashlar');
    fillBox(g, bx - 1, 14, bz - 1, bx + 2, 15, bz + 2, turqTileFn, 'glaze');
  }

  // Front entry step rising smoothly from plaza to portico floor (y = 5)
  fillBox(g, 54, 0, 118, 97, 2, 123, darkBaseFn, 'stone');
  fillBox(g, 56, 3, 115, 95, 4, 119, creamStoneFn, 'ashlar');

  // 2. Main Bathhouse Massing (y = 5..64, z = 18..90, x = 14..137)
  // Dark stone sockle plinth
  fillBox(g, 14, 0, 18, 137, 11, 90, darkBaseFn, 'stone');
  // Upper sandstone & lime-plaster sanctuary body
  fillBox(g, 14, 12, 18, 137, 58, 90, sandstoneXY, 'ashlar');
  // Side walls dressed with ZY coursing for clean orthogonal grain
  fillBox(g, 14, 12, 18, 19, 58, 90, sandstoneZY, 'ashlar');
  fillBox(g, 132, 12, 18, 137, 58, 90, sandstoneZY, 'ashlar');
  // Recessed lime-plaster panel infill bands along sides & rear
  fillBox(g, 14, 24, 26, 15, 50, 82, plasterZY, 'plaster');
  fillBox(g, 136, 24, 26, 137, 50, 82, plasterZY, 'plaster');
  fillBox(g, 24, 24, 18, 127, 50, 19, plasterXY, 'plaster');

  // Hollow main domed bath hall interior (floor at y = 5!)
  g.clearBox(22, 6, 26, 129, 55, 84);
  // Warm interior checkered sandstone & turquoise tiled floor
  fillBox(g, 22, 5, 26, 129, 5, 84, sandstoneXZ, 'ashlar');
  for (let z = 30; z <= 80; z += 8) {
    for (let x = 28; x <= 122; x += 8) {
      if ((Math.floor(x / 8) + Math.floor(z / 8)) % 2 === 0) {
        fillBox(g, x, 5, z, x + 7, 5, z + 7, paleTurqFn, 'glaze');
      }
    }
  }
  // Roof terrace deck capping main bath hall
  fillBox(g, 12, 56, 16, 139, 61, 92, creamStoneFn, 'ashlar');
  fillBox(g, 14, 62, 18, 137, 62, 90, terraRoofFn, 'tile');
  // Turquoise mosaic cornice frieze & stepped crenellated parapet merlons
  fillBox(g, 13, 55, 17, 138, 57, 91, turqTileFn, 'glaze');
  for (let x = 14; x <= 134; x += 10) {
    fillBox(g, x, 62, 16, Math.min(137, x + 5), 67, 19, creamStoneFn, 'ashlar');
    fillBox(g, x + 1, 68, 16, Math.min(136, x + 4), 70, 19, creamStoneFn, 'ashlar');
    fillBox(g, x, 62, 89, Math.min(137, x + 5), 67, 92, creamStoneFn, 'ashlar');
    fillBox(g, x + 1, 68, 89, Math.min(136, x + 4), 70, 92, creamStoneFn, 'ashlar');
  }
  for (let z = 22; z <= 84; z += 10) {
    fillBox(g, 12, 62, z, 15, 67, Math.min(89, z + 5), creamStoneFn, 'ashlar');
    fillBox(g, 12, 68, z + 1, 15, 70, Math.min(88, z + 4), creamStoneFn, 'ashlar');
    fillBox(g, 136, 62, z, 139, 67, Math.min(89, z + 5), creamStoneFn, 'ashlar');
    fillBox(g, 136, 68, z + 1, 139, 70, Math.min(88, z + 4), creamStoneFn, 'ashlar');
  }

  // Projecting cedar beam tails (`endgrain`) along upper walls for desert vernacular depth
  for (let x = 22; x <= 130; x += 12) {
    fillBox(g, x, 52, 14, x + 2, 54, 18, cedarFn, 'timber');
    fillBox(g, x, 52, 13, x + 2, 54, 13, endgrainFn, 'endgrain');
  }
  for (let z = 28; z <= 80; z += 12) {
    fillBox(g, 10, 52, z, 14, 54, z + 2, cedarFn, 'timber');
    fillBox(g, 9, 52, z, 9, 54, z + 2, endgrainFn, 'endgrain');
    fillBox(g, 137, 52, z, 141, 54, z + 2, cedarFn, 'timber');
    fillBox(g, 142, 52, z, 142, 54, z + 2, endgrainFn, 'endgrain');
  }

  // Corner battered stone pilasters + turquoise corner bands
  for (const [px, pz] of [[12, 16], [133, 16], [12, 85], [133, 85]]) {
    fillBox(g, px, 0, pz, px + 6, 58, pz + 6, creamStoneFn, 'ashlar');
    fillBox(g, px, 38, pz, px + 6, 40, pz + 6, turqTileFn, 'glaze');
  }

  // 3. Dry Turquoise-Tiled Sunken Plunge Basin (inside vaulted hall, dryShell: true!)
  // Centered at (75.5, 52.5), octagonal raised rim y = 6..11, dry hollow stepped floor y = 2..5
  fillOctagon(g, cx, 52.5, 2, 11, 22, turqTileFn, 'glaze');
  // Hollow basin cavity down to y = 3 (ZERO static water!)
  fillOctagon(g, cx, 52.5, 4, 12, 17, sandFn, 'sand'); // placeholder cleared next
  for (let y = 4; y <= 12; y += 1) {
    for (let dz = -18; dz <= 18; dz += 1) {
      for (let dx = -18; dx <= 18; dx += 1) {
        if (Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.70710678) <= 17.0) {
          g.clear(Math.round(cx + dx), y, Math.round(52.5 + dz));
        }
      }
    }
  }
  // Turquoise-glazed dry tiled basin floor & stepped descending benches
  fillOctagon(g, cx, 52.5, 3, 3, 17.5, deepTurqFn, 'glaze');
  fillOctagon(g, cx, 52.5, 4, 6, 17.5, paleTurqFn, 'glaze', 13.5);
  // Moulded cream marble rim coping
  fillOctagon(g, cx, 52.5, 11, 11, 22.8, creamStoneFn, 'ashlar', 17.2);
  // Dry brass lion-spout fountain pipe on basin north rim (zero water)
  fillBox(g, 73, 11, 31, 78, 16, 35, brassFn, 'brass');
  fillBox(g, 74, 13, 36, 77, 15, 38, brassFn, 'brass');

  // 4. Triple-Arch Striped Horseshoe Portico Arcade (z = 90..112, y = 5..54)
  fillBox(g, 16, 0, 90, 135, 5, 112, creamStoneFn, 'ashlar');
  fillBox(g, 16, 5, 90, 135, 54, 110, plasterXY, 'plaster');
  // Hollow portico vaulted gallery behind arcade arches
  g.clearBox(20, 6, 86, 131, 47, 103);
  // Portico flat terrace roof with warm terracotta inlay tying top-down view harmoniously
  fillBox(g, 15, 53, 89, 136, 55, 112, creamStoneFn, 'ashlar');
  fillBox(g, 20, 55, 92, 131, 55, 108, terraRoofFn, 'tile');
  fillBox(g, 15, 51, 89, 136, 52, 112, turqTileFn, 'glaze');
  for (let x = 18; x <= 132; x += 8) {
    fillBox(g, x, 56, 110, Math.min(134, x + 4), 59, 111, creamStoneFn, 'ashlar');
    fillBox(g, x + 1, 60, 110, Math.min(133, x + 3), 61, 111, turqTileFn, 'glaze');
  }

  // Central GRAND striped horseshoe archway: clear width x = 60..91 (32 vox = 1.60m), y = 6..48!
  carveHorseshoeArchZ(g, cx, 6, 34, 19.0, 84, 110, creamStoneFn, terraTileFn, brassFn, 2);
  // Ensure strict unobstructed central passage through both portico wall & main hall wall!
  g.clearBox(60, 6, 74, 91, 48, 116);
  // Ensure floor threshold underneath stays solid at y = 0..5
  fillBox(g, 58, 0, 74, 93, 5, 114, creamStoneFn, 'ashlar');
  // Central spandrel turquoise & brass rosette medallion crowning hero horseshoe arch (clear above y = 48!)
  fillBox(g, 70, 50, 110, 81, 56, 112, turqTileFn, 'glaze');
  fillBox(g, 72, 51, 112, 79, 55, 113, brassFn, 'brass');
  fillBox(g, 74, 52, 113, 77, 54, 113, glowFn, 'emissive_rune');

  // Twin flanking striped horseshoe arches (side wings)
  carveHorseshoeArchZ(g, 35.5, 6, 28, 11.5, 86, 110, creamStoneFn, terraTileFn, brassFn, 1);
  carveHorseshoeArchZ(g, 115.5, 6, 28, 11.5, 86, 110, creamStoneFn, terraTileFn, brassFn, 1);

  // Second dry ablution trough tucked cleanly inside right portico gallery (dryShell: true!)
  fillBox(g, 108, 6, 98, 125, 13, 108, turqTileFn, 'glaze');
  g.clearBox(110, 9, 100, 123, 14, 106);
  fillBox(g, 108, 13, 98, 125, 13, 99, creamStoneFn, 'ashlar');
  fillBox(g, 108, 13, 107, 125, 13, 108, creamStoneFn, 'ashlar');
  fillBox(g, 108, 13, 98, 109, 13, 108, creamStoneFn, 'ashlar');
  fillBox(g, 124, 13, 98, 125, 13, 108, creamStoneFn, 'ashlar');
  // Brass dry standpipe spout mounted directly on trough rear rim
  fillBox(g, 115, 13, 98, 118, 18, 99, brassFn, 'brass');
  fillBox(g, 115, 16, 100, 118, 18, 101, brassFn, 'brass');

  // Left portico sandstone bench with neatly draped saffron & indigo linen bath towels (`fabric`)
  fillBox(g, 26, 6, 96, 44, 11, 104, creamStoneFn, 'ashlar');
  fillBox(g, 29, 12, 97, 35, 13, 103, saffronClothFn, 'fabric');
  fillBox(g, 37, 12, 97, 42, 13, 103, indigoClothFn, 'fabric');

  // Portico awning shade stripe across front arcade edge (clear above arch spring!)
  fillBox(g, 24, 48, 111, 50, 50, 116, saffronClothFn, 'fabric');
  fillBox(g, 101, 48, 111, 127, 50, 116, indigoClothFn, 'fabric');
  for (let x = 24; x <= 48; x += 6) {
    fillBox(g, x, 48, 111, x + 2, 50, 116, indigoClothFn, 'fabric');
  }
  for (let x = 101; x <= 125; x += 6) {
    fillBox(g, x, 48, 111, x + 2, 50, 116, saffronClothFn, 'fabric');
  }
  // Cedar awning brace beams back to wall
  drawBeam6(g, 26, 46, 110, 26, 48, 115, cedarFn, 'timber', 1, 1, 1);
  drawBeam6(g, 48, 46, 110, 48, 48, 115, cedarFn, 'timber', 1, 1, 1);
  drawBeam6(g, 103, 46, 110, 103, 48, 115, cedarFn, 'timber', 1, 1, 1);
  drawBeam6(g, 125, 46, 110, 125, 48, 115, cedarFn, 'timber', 1, 1, 1);

  // Hanging ornate crescent lantern centered under central horseshoe arch soffit (clear above y = 48!)
  // Wait: put lantern at top of archway y=49..53 inside recess z=98? Keep portal box y=6..48 100% clear!
  // Instead mount glowing brass sconces on front flanking piers + twin hanging lanterns in side arches!
  drawHangingLantern(g, 35, 39, 98, 2, ironFn, 'iron', brassFn, glowFn);
  drawHangingLantern(g, 115, 39, 98, 2, ironFn, 'iron', brassFn, glowFn);

  // Glowing brass wall sconces (`emissive_rune`) flanking main portal piers & rear facade
  drawWallSconce(g, 52, 30, 110, 0, 1, ironFn, 'iron', brassFn, glowFn);
  drawWallSconce(g, 99, 30, 110, 0, 1, ironFn, 'iron', brassFn, glowFn);
  drawWallSconce(g, 18, 28, 110, 0, 1, ironFn, 'iron', brassFn, glowFn);
  drawWallSconce(g, 132, 28, 110, 0, 1, ironFn, 'iron', brassFn, glowFn);

  // Hanging desert sultanate banners flanking portico piers
  drawWallBanner(g, 54, 49, 111, 1, 3, 14, saffronClothFn, brassFn, ironFn, 'fabric');
  drawWallBanner(g, 97, 49, 111, 1, 3, 14, saffronClothFn, brassFn, ironFn, 'fabric');

  // 5. Recessed Mashrabiya & Arched Windows on Side & Rear Elevations
  for (const wz of [34, 64]) {
    drawWindowX(g, wz, wz + 12, 22, 42, 14, -1, {
      frameFn: cedarFn,
      sillFn: creamStoneFn,
      glowFn,
      sillMat: 'ashlar',
      frameMat: 'timber',
      arched: true,
      depth: 3,
      trimCol: brassFn,
      trimMat: 'brass',
      useGlass: false,
    });
    drawWindowX(g, wz, wz + 12, 22, 42, 137, 1, {
      frameFn: cedarFn,
      sillFn: creamStoneFn,
      glowFn,
      sillMat: 'ashlar',
      frameMat: 'timber',
      arched: true,
      depth: 3,
      trimCol: brassFn,
      trimMat: 'brass',
      useGlass: false,
    });
  }
  // Rear mashrabiya lattice windows & recessed timber service door
  drawMashrabiyaWindowZ(g, 34, 52, 26, 44, 18, -1, cedarFn, creamStoneFn, turqTileFn, glowFn);
  drawMashrabiyaWindowZ(g, 99, 117, 26, 44, 18, -1, cedarFn, creamStoneFn, turqTileFn, glowFn);
  // Rear recessed oak bath-attendant service door
  g.clearBox(68, 6, 17, 83, 30, 22);
  fillBox(g, 66, 6, 16, 67, 32, 21, creamStoneFn, 'ashlar');
  fillBox(g, 84, 6, 16, 85, 32, 21, creamStoneFn, 'ashlar');
  fillBox(g, 66, 31, 16, 85, 34, 21, turqTileFn, 'glaze');
  fillBox(g, 68, 6, 20, 83, 30, 21, cedarFn, 'timber');
  fillBox(g, 74, 16, 19, 77, 19, 19, brassFn, 'brass');
  drawWallSconce(g, 61, 24, 17, 0, -1, ironFn, 'iron', brassFn, glowFn);
  drawWallSconce(g, 90, 24, 17, 0, -1, ironFn, 'iron', brassFn, glowFn);

  // Rear hypocaust furnace stone chimney stack with brass louvered vent cap + firewood rack
  fillBox(g, 20, 6, 8, 32, 74, 19, sandstoneXY, 'ashlar');
  fillBox(g, 19, 74, 7, 33, 76, 20, creamStoneFn, 'ashlar');
  fillBox(g, 20, 77, 8, 32, 82, 19, brassFn, 'brass');
  fillBox(g, 22, 83, 10, 30, 85, 17, ironFn, 'iron');
  // Grounded cedar firewood stack for bath furnace
  for (let row = 0; row < 3; row += 1) {
    fillBox(g, 35, 6 + row * 4, 10, 50, 9 + row * 4, 17, cedarFn, 'timber');
    for (let x = 36; x <= 48; x += 4) {
      fillBox(g, x, 6 + row * 4, 9, x + 2, 8 + row * 4, 9, endgrainFn, 'endgrain');
    }
  }

  // 6. Triple Ribbed Turquoise-and-Sandstone Cupolas with Pierced Starlight Oculus Domes
  // Twin flanking cupolas (left & right wings)
  drawRibbedCupola(
    g, 32.5, czMain, 61, 10, 15.5, 25, 16.5, 8,
    creamStoneFn, turqTileFn, deepTurqFn, brassFn, glowFn, 107, false
  );
  drawRibbedCupola(
    g, 118.5, czMain, 61, 10, 15.5, 25, 16.5, 8,
    creamStoneFn, turqTileFn, deepTurqFn, brassFn, glowFn, 107, false
  );
  // Central GRAND ribbed turquoise-and-sandstone cupola crowning exact peak y = 135 (6.80m!)
  drawRibbedCupola(
    g, cx, czMain, 61, 15, 25.5, 39, 27.5, 12,
    creamStoneFn, turqTileFn, deepTurqFn, brassFn, glowFn, 135, true
  );

  // Subtle weathered sandstone dust band near plinth bottom
  for (let x = 14; x <= 137; x += 1) {
    if (hash2(x, 12, 41) > 0.65) {
      g.set(x, 6, 17, shadeColorHex(0xc8a472, 0.92), 'sand');
    }
  }

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_courtyard_apron`,
      minX: -3.6,
      maxX: 3.6,
      minZ: -2.95,
      maxZ: 2.95,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_portico_arcade`,
      minX: -2.95,
      maxX: 2.95,
      minZ: 1.35,
      maxZ: 2.45,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_bath_hall_floor`,
      minX: -2.65,
      maxX: 2.65,
      minZ: -1.85,
      maxZ: 1.05,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'glaze',
    }),
    Object.freeze({
      id: `span_${entryId}_roof_terrace`,
      minX: -3.1,
      maxX: 3.1,
      minZ: -2.3,
      maxZ: 1.35,
      topY: 3.15,
      bottomY: 2.8,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'tile',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishCivicHallHandle(entryId, g, ctx, {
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
  name: '曜塔穹顶浴场',
  nameEn: 'Sunspire Domed Hammam Bathhouse',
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
