/**
 * @file src/content/packs/buildings_civic/regional_civic_baths_and_assembly_halls/civ_greyharbor_customs_weigh_house.js
 * Greyharbor Customs Weigh-House (`coastal_saltmarsh_harbor`, `kingdom_greyharbor_south`).
 *
 * Sculpted at VS = 0.05m (7.40m W x 6.80m H x 6.00m D -> 148 x 136 x 120 vox occupied):
 * - Weathered maritime red-brick (`tile` with running-bond ashlar course shader) and dark-oak
 *   customs weigh-house seated on a dressed harbor granite quay apron
 * - Large unobstructed front stone-voussoir weighing archway (clear central lane x = 60..91,
 *   1.60m wide x 2.05m high) framing a gleaming chain-hung brass balance beam & twin pans
 * - Stepped Dutch-maritime gable crowned by a projecting forged-iron I-beam cargo hoist crane,
 *   diagonal stay strut, grooved pulley sheave, taut 6-connected chain & hoisted spice crate
 * - Steep blue-slate mansard roof (`stone` with tile shingle shader), iron ridge cresting,
 *   peaked mansard dormers, rear brick chimney & wrought-iron S-shaped wall tie-rods
 * - Dockside cargo crates, dry iron-hooped oak barrels, burlap sacks & glowing harbor lanterns
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  lerpColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBeam6,
  drawCargoCrate,
  drawCornerQuoins,
  drawDryBarrel,
  drawHoistChain6,
  drawWallBanner,
  drawWallSconce,
  drawWindowX,
  drawWindowZ,
  fillBox,
  fillCylinderX,
  finishCivicHallHandle,
  hash2,
  pinFootprintBounds,
} from './civic_hall_helpers.js';

export const entryId = 'civ_greyharbor_customs_weigh_house';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const CANONICAL_SUB_BIOME_ID = 'coastal_saltmarsh_harbor';
export const ATLAS_BELT_ID = 'eastmere_lowlands';
export const POLITY_ID = 'kingdom_greyharbor_south';
export const DOOR_CLEAR_WIDTH_M = 1.6; // 32 vox unobstructed central weighing archway lane (x = 60..91)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'tile',
  'timber',
  'endgrain',
  'brass',
  'iron',
  'forged_metal',
  'fabric',
  'glass',
  'plaster',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

/**
 * Heavy wrought-iron S-anchor structural wall tie-rod typical of maritime brick weigh-houses.
 */
function drawWallTieAnchor(g, x, y, zWall, dir, forgedFn) {
  const z = zWall + dir;
  fillBox(g, x, y - 5, z, x + 1, y + 5, z, forgedFn, 'forged_metal');
  fillBox(g, x - 2, y + 4, z, x + 1, y + 5, z, forgedFn, 'forged_metal');
  fillBox(g, x, y - 5, z, x + 3, y - 4, z, forgedFn, 'forged_metal');
  fillBox(g, x - 1, y - 1, z, x + 2, y + 1, z, forgedFn, 'forged_metal');
}

/**
 * Ornate visible brass balance beam & twin hanging scale pans framed inside the front archway.
 * Central lane x = 60..91, y = 6..46 stays 100% unobstructed!
 */
function drawCustomsBalanceFrame(g, cx, beamY, zCenter, oakFn, forgedFn, brassFn, ironFn) {
  // Heavy oak ceiling support beam anchoring fulcrum cleanly to arch masonry walls
  fillBox(g, 42, beamY + 7, zCenter - 2, 109, beamY + 11, zCenter + 2, oakFn, 'timber');
  // Central forged-iron suspension shackle
  fillBox(g, Math.floor(cx) - 1, beamY + 1, zCenter - 1, Math.floor(cx) + 2, beamY + 7, zCenter + 1, forgedFn, 'forged_metal');
  // Gleaming brass balance cross-beam spanning wide across archway flanks
  fillBox(g, 49, beamY - 1, zCenter - 1, 102, beamY + 1, zCenter + 1, brassFn, 'brass');
  fillBox(g, Math.floor(cx) - 2, beamY - 2, zCenter - 2, Math.floor(cx) + 3, beamY + 2, zCenter + 2, brassFn, 'brass');
  // Vertical brass pointer needle above fulcrum
  fillBox(g, Math.floor(cx), beamY + 2, zCenter, Math.floor(cx) + 1, beamY + 6, zCenter + 1, brassFn, 'brass');

  // Left (x = 52) & Right (x = 99) chain-hung brass scale pans (strictly OUTSIDE x = 60..91!)
  for (const px of [52, 99]) {
    // 2-vox thick forged iron end-rings
    fillBox(g, px - 1, beamY - 3, zCenter - 1, px + 1, beamY + 1, zCenter + 1, forgedFn, 'forged_metal');
    // Three 2-vox 6-connected chain drops flaring cleanly to pan rim at y = 34
    const panY = 34;
    drawBeam6(g, px, beamY - 3, zCenter, px, panY + 1, zCenter, ironFn, 'iron', 1, 0, 1);
    drawBeam6(g, px, panY + 6, zCenter, px - 4, panY + 1, zCenter, ironFn, 'iron', 1, 0, 1);
    drawBeam6(g, px, panY + 6, zCenter, px + 4, panY + 1, zCenter, ironFn, 'iron', 1, 0, 1);
    // Dished circular/square brass weighing pan
    fillBox(g, px - 5, panY, zCenter - 5, px + 5, panY + 1, zCenter + 5, brassFn, 'brass');
    fillBox(g, px - 4, panY - 1, zCenter - 4, px + 4, panY - 1, zCenter + 4, brassFn, 'brass');
  }
}

/**
 * Peaked slate mansard dormer with stucco cheeks, dark-oak frame & warm glowing leaded glass.
 */
function drawMansardDormerX(g, wallX, dir, cz, baseY, slateFn, stuccoFn, oakFn, glassFn, glowFn) {
  const xOut = wallX + dir * 8;
  const xLo = Math.min(wallX - dir * 6, xOut);
  const xHi = Math.max(wallX - dir * 6, xOut);
  fillBox(g, xLo, baseY, cz - 7, xHi, baseY + 14, cz + 7, stuccoFn, 'plaster');
  fillBox(g, xOut - dir, baseY + 2, cz - 5, xOut + dir * 0, baseY + 11, cz + 5, oakFn, 'timber');
  g.clearBox(xOut - dir * 2, baseY + 3, cz - 4, xOut, baseY + 10, cz + 4);
  fillBox(g, xOut - dir * 2, baseY + 3, cz - 4, xOut - dir * 2, baseY + 10, cz + 4, glowFn, 'emissive_rune');
  fillBox(g, xOut - dir * 1, baseY + 3, cz - 4, xOut - dir * 1, baseY + 10, cz + 4, glassFn, 'glass');
  fillBox(g, xOut, baseY + 3, cz, xOut, baseY + 10, cz + 1, oakFn, 'timber');
  fillBox(g, xOut, baseY + 6, cz - 4, xOut, baseY + 7, cz + 4, oakFn, 'timber');
  // Pitched slate dormer gable roof
  for (let dy = 0; dy <= 7; dy += 1) {
    fillBox(g, xLo - dir, baseY + 14 + dy, cz - 8 + dy, xOut + dir, baseY + 14 + dy, cz + 8 - dy, slateFn, 'stone');
  }
}

function buildGrid() {
  // Exact even-odd aligned grid: occupied x: 2..149 (7.40m), y: 0..135 (6.80m), z: 2..121 (6.00m)
  const g = new VoxelCraftGrid(152, 140, 124, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });
  const cx = 75.5;

  // Maritime red-brick & cool blue-slate mansard palette (ALL canonical paint() presets!)
  const graniteXY = paint('ashlar', 0x555b62, { plane: 'xy', courseH: 5, blockW: 12, variance: 0.08 });
  const graniteXZ = paint('ashlar', 0x5d646b, { plane: 'xz', blockW: 10, blockD: 10, variance: 0.07 });
  const slateXY = paint('tile', 0x3b4d63, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.09 });
  const slateZY = paint('tile', 0x35465b, { plane: 'zy', courseH: 4, blockW: 7, variance: 0.09 });
  const slateXZ = paint('tile', 0x41546c, { plane: 'xz', courseH: 4, blockW: 7, variance: 0.08 });
  const limeFn = paint('ashlar', 0xe2dac9, { plane: 'xy', courseH: 4, blockW: 10, variance: 0.06 });
  const brickXY = paint('ashlar', 0x9b4434, { plane: 'xy', courseH: 3, blockW: 7, variance: 0.1 });
  const brickZY = paint('ashlar', 0x913e2f, { plane: 'zy', courseH: 3, blockW: 7, variance: 0.1 });
  const darkOakFn = paint('timber', 0x422a1b, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.08 });
  const crateOakFn = paint('timber', 0x7b5434, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.09 });
  const endgrainFn = paint('endgrain', 0x644127, { variance: 0.08 });
  const brassFn = paint('metal', 0xd8a73e, { variance: 0.09 });
  const ironFn = paint('metal', 0x2e3238, { variance: 0.08 });
  const forgedFn = paint('metal', 0x23262b, { variance: 0.07 });
  const burlapFn = paint('silk', 0xb6976c, { variance: 0.09 });
  const bannerBlueFn = paint('silk', 0x1f4268, { variance: 0.07 });
  const plasterFn = paint('plaster', 0xece6d8, { plane: 'xy', variance: 0.06 });
  const glassFn = paint('glaze', 0x89b3c4, { variance: 0.07 });
  const glowFn = (x, y, z) => lerpColorHex(0xffb847, 0xffe69c, hash2(x >> 1, y + z, 181));

  // 1. Harbor Granite Quay Apron (minY === 0)
  fillBox(g, 4, 0, 6, 147, 5, 118, graniteXZ, 'stone');
  // Continuous low granite footing kerbs flush to exact even-odd bounds x:2..149, z:2..121
  fillBox(g, 2, 0, 44, 3, 1, 79, graniteXY, 'stone');
  fillBox(g, 148, 0, 44, 149, 1, 79, graniteXY, 'stone');
  fillBox(g, 56, 0, 2, 95, 1, 5, graniteXY, 'stone');
  fillBox(g, 56, 0, 119, 95, 1, 121, graniteXY, 'stone');
  pinFootprintBounds(g, 2, 149, 2, 121, cx, 61.5, graniteXY, 'stone');
  // Front stone loading kerb step edge
  fillBox(g, 6, 5, 115, 145, 5, 118, limeFn, 'ashlar');
  // Heavy forged-iron harbor mooring bollard on front corners
  for (const bx of [12, 138]) {
    fillBox(g, bx - 2, 6, 112, bx + 2, 13, 116, forgedFn, 'forged_metal');
    fillBox(g, bx - 3, 12, 111, bx + 3, 14, 117, ironFn, 'iron');
    fillBox(g, bx - 3, 7, 111, bx + 3, 8, 117, burlapFn, 'fabric');
  }

  // 2. Red-Brick & Dark-Oak Weigh-House Body (y = 6..70, x = 18..133, z = 18..94)
  fillBox(g, 18, 6, 18, 133, 14, 94, graniteXY, 'stone');
  fillBox(g, 18, 15, 18, 133, 70, 94, brickXY, 'tile');
  fillBox(g, 18, 15, 18, 22, 70, 94, brickZY, 'tile');
  fillBox(g, 129, 15, 18, 133, 70, 94, brickZY, 'tile');

  // Hollow weighing bay & counting house interior (floor at y = 5!)
  g.clearBox(25, 6, 25, 126, 67, 87);
  fillBox(g, 25, 5, 25, 126, 5, 87, graniteXZ, 'stone');
  // Raised interior weighing plank bridge with iron edge framing plates
  fillBox(g, 48, 5, 42, 103, 5, 84, darkOakFn, 'timber');
  fillBox(g, 48, 5, 83, 103, 5, 84, ironFn, 'iron');
  fillBox(g, 48, 5, 42, 103, 5, 43, ironFn, 'iron');
  fillBox(g, 48, 5, 42, 49, 5, 84, ironFn, 'iron');
  fillBox(g, 102, 5, 42, 103, 5, 84, ironFn, 'iron');
  fillBox(g, 74, 5, 42, 77, 5, 84, ironFn, 'iron');
  // Interior counting desk visible deep behind left flank
  fillBox(g, 28, 6, 30, 46, 16, 42, darkOakFn, 'timber');
  fillBox(g, 29, 17, 32, 37, 18, 38, plasterFn, 'plaster');

  // Cream limestone corner quoins + horizontal stringcourses
  drawCornerQuoins(g, 17, 17, 1, 1, 15, 70, limeFn, 'ashlar');
  drawCornerQuoins(g, 134, 17, -1, 1, 15, 70, limeFn, 'ashlar');
  drawCornerQuoins(g, 17, 95, 1, -1, 15, 70, limeFn, 'ashlar');
  drawCornerQuoins(g, 134, 95, -1, -1, 15, 70, limeFn, 'ashlar');
  fillBox(g, 16, 42, 16, 135, 44, 96, limeFn, 'ashlar');
  fillBox(g, 16, 68, 16, 135, 71, 96, limeFn, 'ashlar');

  // Wrought-iron S-anchor structural wall tie-rods on brick elevations
  for (const ax of [34, 116]) {
    drawWallTieAnchor(g, ax, 56, 94, 1, forgedFn);
    drawWallTieAnchor(g, ax, 56, 18, -1, forgedFn);
  }
  for (const az of [44, 68]) {
    drawWallTieAnchor(g, 17, 56, az, -1, forgedFn);
    drawWallTieAnchor(g, 134, 56, az, 1, forgedFn);
  }

  // 3. Large Unobstructed Front Weighing Archway (clear central lane x = 60..91, y = 6..46!)
  // Wide arch spans x = 44..107 so twin brass balance pans flank cleanly inside the arch!
  const archR = 31.5;
  const springY = 30;
  for (let y = 6; y <= 62; y += 1) {
    for (let x = 43; x <= 108; x += 1) {
      const dx = Math.abs(x - cx);
      if (y <= springY) {
        if (dx <= archR) g.clearBox(x, y, 82, x, y, 96);
      } else {
        const dy = y - springY;
        if (dx * dx + dy * dy <= archR * archR + 0.5) {
          g.clearBox(x, y, 82, x, y, 96);
        }
      }
    }
  }
  // Moulded limestone arch voussoirs & brass keystone
  for (let y = 6; y <= 66; y += 1) {
    for (let x = 39; x <= 112; x += 1) {
      const dx = x - cx;
      const adx = Math.abs(dx);
      if (y <= springY) {
        if (adx > archR && adx <= archR + 4.5) {
          const isBlock = Math.floor(y / 5) % 2 === 0;
          fillBox(g, x, y, 87, x, y, isBlock ? 97 : 96, limeFn, 'ashlar');
        }
      } else {
        const dy = y - springY;
        const dist = Math.hypot(dx, dy);
        if (dist >= archR && dist <= archR + 4.5) {
          const isKey = adx <= 2.2 && y >= 58;
          fillBox(g, x, y, 87, x, y, isKey ? 98 : 96, isKey ? brassFn : limeFn, isKey ? 'brass' : 'ashlar');
        }
      }
    }
  }

  // Prominent VISIBLE Brass Balance Frame framed directly inside the open archway!
  drawCustomsBalanceFrame(g, cx, 50, 82, darkOakFn, forgedFn, brassFn, ironFn);
  // Guarantee strict unobstructed central portal lane (x = 60..91, y = 6..46, z = 78..118)
  g.clearBox(60, 6, 78, 91, 46, 118);

  // Glowing harbor wall lanterns & maritime customs banners cleanly BELOW upper windows!
  drawWallSconce(g, 37, 29, 95, 0, 1, ironFn, 'iron', brassFn, glowFn);
  drawWallSconce(g, 114, 29, 95, 0, 1, ironFn, 'iron', brassFn, glowFn);
  drawWallBanner(g, 26, 40, 95, 1, 2, 15, bannerBlueFn, brassFn, ironFn, 'fabric');
  drawWallBanner(g, 125, 40, 95, 1, 2, 15, bannerBlueFn, brassFn, ironFn, 'fabric');

  // 4. Stepped Dutch-Maritime Brick Gable & Projecting Iron-Beam Cargo Hoist Crane!
  for (let step = 0; step < 5; step += 1) {
    const sy0 = 70 + step * 11;
    const sy1 = Math.min(123, sy0 + 11);
    const hw = 36 - step * 6;
    fillBox(g, Math.round(cx - hw), sy0, 88, Math.round(cx + hw), sy1, 95, brickXY, 'tile');
    // Cream limestone coping steps capping each gable tier
    fillBox(g, Math.round(cx - hw - 1), sy1, 87, Math.round(cx + hw + 1), sy1 + 1, 96, limeFn, 'ashlar');
    // Gable peak step corner scroll bricks
    if (step > 0) {
      fillBox(g, Math.round(cx - hw - 3), sy0, 88, Math.round(cx - hw), sy0 + 4, 95, limeFn, 'ashlar');
      fillBox(g, Math.round(cx + hw), sy0, 88, Math.round(cx + hw + 3), sy0 + 4, 95, limeFn, 'ashlar');
    }
  }
  // Steep roof cap tying gable cleanly back to main mansard mass
  fillBox(g, 48, 70, 56, 103, 108, 90, slateXZ, 'stone');
  // Peak carved limestone & brass maritime finial reaching EXACT y = 135 (6.80m!)
  const fx = Math.floor(cx);
  fillBox(g, fx - 3, 123, 88, fx + 4, 127, 95, limeFn, 'ashlar');
  fillBox(g, fx - 1, 128, 90, fx + 2, 131, 93, brassFn, 'brass');
  fillBox(g, fx, 131, 91, fx + 1, 135, 92, brassFn, 'brass');
  // Horizontal vane crossbar at peak (2-vox thick 6-connected)
  fillBox(g, fx - 5, 133, 91, fx + 6, 134, 92, ironFn, 'iron');

  // Open upper loading-loft double doors under hoist crane
  g.clearBox(64, 72, 86, 87, 96, 96);
  fillBox(g, 64, 72, 86, 87, 96, 87, glowFn, 'emissive_rune');
  fillBox(g, 61, 72, 93, 63, 96, 98, darkOakFn, 'timber');
  fillBox(g, 88, 72, 93, 90, 96, 98, darkOakFn, 'timber');
  fillBox(g, 62, 97, 88, 89, 100, 96, darkOakFn, 'timber');

  // PROJECTING GABLE IRON-BEAM CARGO HOIST CRANE (z = 92..119!)
  // Riveted wall anchor collar plate (`forged_metal`)
  fillBox(g, fx - 4, 102, 92, fx + 5, 111, 96, forgedFn, 'forged_metal');
  // Horizontal forged-iron I-beam jib projecting boldly forward
  fillBox(g, fx - 1, 105, 95, fx + 2, 109, 118, ironFn, 'iron');
  fillBox(g, fx - 2, 104, 95, fx + 3, 105, 119, forgedFn, 'forged_metal');
  fillBox(g, fx - 2, 109, 95, fx + 3, 110, 119, forgedFn, 'forged_metal');
  // 6-connected heavy diagonal iron stay strut anchored below loft lintel
  drawBeam6(g, fx - 1, 98, 94, fx - 1, 104, 111, forgedFn, 'forged_metal', 2, 1, 1);
  // Grooved spoked pulley sheave at jib tip (z = 115)
  fillCylinderX(g, fx - 2, fx + 3, 102, 115, 3.8, ironFn, 'iron');
  fillCylinderX(g, fx - 3, fx + 4, 102, 115, 1.8, brassFn, 'brass');
  // Taut vertical 6-connected iron hoist chain (y = 75..100) + suspended roped cargo crate!
  drawHoistChain6(g, fx, 75, 101, 114, ironFn, forgedFn);
  // Iron lifting hook collar gripping crate cleanly (strictly ABOVE archway portal y=6..46!)
  fillBox(g, fx - 1, 74, 113, fx + 2, 76, 116, forgedFn, 'forged_metal');
  drawCargoCrate(g, fx - 4, 62, 110, 10, 11, 10, crateOakFn, darkOakFn, ironFn, plasterFn);
  // Burlap lashing strap around hoisted crate connecting to hook at y = 74
  fillBox(g, fx - 1, 72, 109, fx + 2, 74, 120, burlapFn, 'fabric');
  fillBox(g, fx - 5, 68, 114, fx + 6, 70, 116, burlapFn, 'fabric');

  // 5. Recessed Harbor Warehouse Windows (`emissive_rune` + `glass`)
  const winOpts = {
    frameFn: darkOakFn,
    sillFn: limeFn,
    glassFn,
    glowFn,
    sillMat: 'ashlar',
    frameMat: 'timber',
    arched: true,
    depth: 3,
    trimCol: brassFn,
    trimMat: 'brass',
  };
  // Front upper flank windows beside weighing arch
  drawWindowZ(g, 26, 36, 48, 62, 94, 1, winOpts);
  drawWindowZ(g, 115, 125, 48, 62, 94, 1, winOpts);
  // Side elevations (2 stories x 2 bays)
  for (const [wz0, wz1] of [[32, 46], [64, 78]]) {
    drawWindowX(g, wz0, wz1, 19, 34, 18, -1, winOpts);
    drawWindowX(g, wz0, wz1, 49, 63, 18, -1, winOpts);
    drawWindowX(g, wz0, wz1, 19, 34, 133, 1, winOpts);
    drawWindowX(g, wz0, wz1, 49, 63, 133, 1, winOpts);
  }
  // Rear facade windows & double rear cargo loading doors
  for (const [wx0, wx1] of [[28, 42], [109, 123]]) {
    drawWindowZ(g, wx0, wx1, 19, 34, 18, -1, winOpts);
    drawWindowZ(g, wx0, wx1, 49, 63, 18, -1, winOpts);
  }
  drawWindowZ(g, 68, 83, 49, 63, 18, -1, winOpts);
  g.clearBox(62, 6, 17, 89, 36, 23);
  fillBox(g, 60, 6, 16, 61, 38, 21, limeFn, 'ashlar');
  fillBox(g, 90, 6, 16, 91, 38, 21, limeFn, 'ashlar');
  fillBox(g, 60, 37, 16, 91, 40, 21, limeFn, 'ashlar');
  fillBox(g, 62, 6, 20, 89, 36, 21, darkOakFn, 'timber');
  fillBox(g, 75, 6, 19, 76, 36, 19, ironFn, 'iron');
  fillBox(g, 62, 14, 19, 89, 15, 19, forgedFn, 'forged_metal');
  fillBox(g, 62, 28, 19, 89, 29, 19, forgedFn, 'forged_metal');
  drawWallSconce(g, 55, 28, 17, 0, -1, ironFn, 'iron', brassFn, glowFn);
  drawWallSconce(g, 96, 28, 17, 0, -1, ironFn, 'iron', brassFn, glowFn);

  // 6. Steep Blue-Slate Mansard Roof (`stone` with tile shader) & Mansard Dormers
  // Lower steep mansard skirt (y = 71..99)
  for (let dy = 0; dy <= 28; dy += 1) {
    const inset = Math.floor(dy * 0.46);
    const x0 = 15 + inset;
    const x1 = 136 - inset;
    const z0 = 15 + inset;
    const z1 = 97 - inset;
    const y = 71 + dy;
    fillBox(g, x0, y, z0, x1, y, z1, slateXZ, 'stone');
    fillBox(g, x0, y, z0, x1, y, z0 + 1, slateXY, 'stone');
    fillBox(g, x0, y, z1 - 1, x1, y, z1, slateXY, 'stone');
    fillBox(g, x0, y, z0, x0 + 1, y, z1, slateZY, 'stone');
    fillBox(g, x1 - 1, y, z0, x1, y, z1, slateZY, 'stone');
  }
  // Upper shallower slate mansard cap (y = 100..112) with iron ridge cresting
  for (let dy = 0; dy <= 12; dy += 1) {
    const inset = 13 + dy;
    const x0 = 15 + inset;
    const x1 = 136 - inset;
    const z0 = 15 + inset;
    const z1 = 97 - inset;
    fillBox(g, x0, 100 + dy, z0, x1, 100 + dy, z1, slateXZ, 'stone');
  }
  fillBox(g, 28, 113, 40, 123, 114, 72, ironFn, 'iron');
  for (let x = 32; x <= 120; x += 8) {
    fillBox(g, x, 115, 55, x + 1, 117, 57, brassFn, 'brass');
  }
  // Peaked slate mansard dormers on BOTH sides (+X/-X) & rear (-Z)
  for (const dz of [39, 71]) {
    drawMansardDormerX(g, 21, -1, dz, 73, slateZY, plasterFn, darkOakFn, glassFn, glowFn);
    drawMansardDormerX(g, 130, 1, dz, 73, slateZY, plasterFn, darkOakFn, glassFn, glowFn);
  }
  // Projecting red-brick rear counting-house chimney with twin terracotta pots
  fillBox(g, 112, 70, 22, 122, 118, 32, brickXY, 'tile');
  fillBox(g, 111, 118, 21, 123, 120, 33, limeFn, 'ashlar');
  fillBox(g, 113, 121, 24, 116, 126, 27, brickXY, 'tile');
  fillBox(g, 118, 121, 27, 121, 126, 30, brickXY, 'tile');

  // 7. Dockside Cargo Crates, Dry Barrels & Burlap Sacks (strictly outside x = 60..91!)
  drawCargoCrate(g, 18, 6, 98, 14, 12, 12, crateOakFn, darkOakFn, ironFn, plasterFn);
  drawCargoCrate(g, 20, 18, 100, 10, 9, 10, crateOakFn, darkOakFn, ironFn, plasterFn);
  drawDryBarrel(g, 36, 6, 104, 12, 4.4, darkOakFn, ironFn);
  // Burlap spice sacks stacked beside right flank crate
  drawCargoCrate(g, 116, 6, 99, 13, 11, 12, crateOakFn, darkOakFn, ironFn, plasterFn);
  drawDryBarrel(g, 134, 6, 102, 12, 4.4, darkOakFn, ironFn);
  drawDryBarrel(g, 112, 6, 106, 11, 4.0, darkOakFn, ironFn);
  fillBox(g, 117, 17, 101, 126, 21, 108, burlapFn, 'fabric');
  fillBox(g, 118, 22, 102, 124, 24, 107, burlapFn, 'fabric');
  // Timber cargo pallets stacked neatly along left/right flanks with exposed endgrain
  for (let i = 0; i < 3; i += 1) {
    fillBox(g, 10, 6, 36 + i * 16, 17, 9, 46 + i * 16, crateOakFn, 'timber');
    fillBox(g, 9, 7, 37 + i * 16, 9, 8, 45 + i * 16, endgrainFn, 'endgrain');
  }

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_quay_apron`,
      minX: -3.6,
      maxX: 3.6,
      minZ: -2.9,
      maxZ: 2.9,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_weigh_bridge`,
      minX: -1.4,
      maxX: 1.4,
      minZ: -0.95,
      maxZ: 1.15,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_counting_floor`,
      minX: -2.55,
      maxX: 2.55,
      minZ: -1.85,
      maxZ: 1.25,
      topY: 0.3,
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
  name: '灰港海关过磅行',
  nameEn: 'Greyharbor Customs Weigh-House',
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
