/**
 * @file src/content/packs/buildings_civic/regional_civic_baths_and_assembly_halls/civ_morningstar_courthouse_bell_hall.js
 * Morningstar Municipal Courthouse (`wildflower_meadow`, `kingdom_morningstar`).
 *
 * Sculpted at VS = 0.05m (7.40m W x 7.40m H x 6.00m D -> 148 x 148 x 120 vox occupied):
 * - Dignified ivory limestone and crimson red-slate municipal town hall & magistrate courthouse
 * - Monumental four-column classical pedimented portico with proud brass Scales of Justice
 *   tympanum relief and unobstructed 1.60m oak double-arch portal (x = 60..91, y = 10..50)
 * - Rhythmic recessed wall pilasters, rusticated corner quoins, belt stringcourses, and
 *   twin-story arched leaded-glass hall windows with warm glowing interior (`emissive_rune`)
 * - Steep red-slate hipped roof with side dormers, stone chimneys, iron ridge cresting, and
 *   octagonal brass roof bell-cupola housing a real hanging bronze bell (exact 7.40m peak)
 * - Furnished checkered lobby floor, raised magistrate's bench, crimson runner & civic planters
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
  drawCornerQuoins,
  drawPedestalBrazier,
  drawWallBanner,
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

export const entryId = 'civ_morningstar_courthouse_bell_hall';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'wildflower_meadow';
export const CANONICAL_SUB_BIOME_ID = 'dawncrest_alluvial_farmland';
export const ATLAS_BELT_ID = 'windward_meadows';
export const POLITY_ID = 'kingdom_morningstar';
export const DOOR_CLEAR_WIDTH_M = 1.6; // 32 vox unobstructed courthouse portal (x = 60..91)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'tile',
  'brass',
  'iron',
  'fabric',
  'glass',
  'foliage',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

/**
 * Proud 2-vox sculptural brass Scales of Justice & Morningstar crest on pediment tympanum.
 */
function drawScalesOfJusticeCrest(g, cx, cy, zWall, brassFn, ivoryFn) {
  const z1 = zWall + 1;
  const z2 = zWall + 2;
  // Central vertical Morningstar pillar
  fillBox(g, cx - 1, cy - 6, z1, cx + 2, cy + 7, z2, brassFn, 'brass');
  fillBox(g, cx - 3, cy - 7, z1, cx + 4, cy - 5, z2, brassFn, 'brass');
  // Top star crown
  fillBox(g, cx - 2, cy + 6, z1, cx + 3, cy + 8, z2, brassFn, 'brass');
  // Horizontal balance beam
  fillBox(g, cx - 13, cy + 3, z1, cx + 14, cy + 4, z2, brassFn, 'brass');
  // Left & right suspended scale chains (2-vox thick 6-connected!) & shallow brass pans
  for (const px of [cx - 12, cx + 11]) {
    drawBeam6(g, px, cy + 3, z1, px - 2, cy - 3, z1, brassFn, 'brass', 1, 0, 1);
    drawBeam6(g, px + 1, cy + 3, z1, px + 3, cy - 3, z1, brassFn, 'brass', 1, 0, 1);
    fillBox(g, px - 3, cy - 4, z1, px + 4, cy - 3, z2, brassFn, 'brass');
    fillBox(g, px - 2, cy - 5, z1, px + 3, cy - 5, z2, ivoryFn, 'plaster');
  }
}

/**
 * Manicured classical boxwood planter flanking grand courthouse stairs.
 */
function drawBoxwoodPlanter(g, cx, cz, baseY, stoneFn, foliageFn, bloomHex) {
  fillBox(g, cx - 5, baseY, cz - 5, cx + 5, baseY + 6, cz + 5, stoneFn, 'ashlar');
  fillBox(g, cx - 6, baseY + 6, cz - 6, cx + 6, baseY + 7, cz + 6, stoneFn, 'ashlar');
  fillBox(g, cx - 4, baseY + 8, cz - 4, cx + 4, baseY + 13, cz + 4, foliageFn, 'foliage');
  fillBox(g, cx - 3, baseY + 14, cz - 3, cx + 3, baseY + 16, cz + 3, foliageFn, 'foliage');
  for (let z = cz - 4; z <= cz + 4; z += 2) {
    for (let x = cx - 4; x <= cx + 4; x += 2) {
      if (hash2(x, z, 211) > 0.72) {
        g.set(x, baseY + 13, z, bloomHex, 'foliage');
      }
    }
  }
}

function buildGrid() {
  // Exact even-odd aligned grid: occupied x: 2..149 (7.40m), y: 0..147 (7.40m), z: 2..121 (6.00m)
  const g = new VoxelCraftGrid(152, 152, 124, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });
  const cx = 75.5;
  const czMain = 54.5;

  // Dignified Morningstar civic limestone & red-slate palette
  const graniteXY = paint('ashlar', 0x5c6068, { plane: 'xy', courseH: 5, blockW: 12, variance: 0.08 });
  const graniteXZ = paint('ashlar', 0x626770, { plane: 'xz', blockW: 10, blockD: 10, variance: 0.07 });
  const limeXY = paint('ashlar', 0xe6dfd0, { plane: 'xy', courseH: 5, blockW: 12, variance: 0.06 });
  const limeZY = paint('ashlar', 0xe1dacb, { plane: 'zy', courseH: 5, blockW: 12, variance: 0.06 });
  const limeTrimFn = paint('ashlar', 0xf0eadb, { plane: 'xy', courseH: 4, blockW: 10, variance: 0.05 });
  const plasterFn = paint('plaster', 0xf2ede0, { plane: 'xy', variance: 0.05 });
  const oakFn = paint('timber', 0x4c3220, { plane: 'xy', plankW: 4, plankLen: 22, variance: 0.08 });
  const endgrainFn = paint('endgrain', 0x70492e, { variance: 0.08 });
  const redSlateX = paint('tile', 0x8e2e2a, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.09 });
  const redSlateZ = paint('tile', 0x842926, { plane: 'zy', courseH: 4, blockW: 7, variance: 0.09 });
  const redSlateTop = paint('tile', 0x99342f, { plane: 'xz', courseH: 4, blockW: 7, variance: 0.08 });
  const brassFn = paint('metal', 0xd6a53f, { variance: 0.09 });
  const darkBronzeFn = paint('metal', 0x946b25, { variance: 0.08 });
  const ironFn = paint('metal', 0x2d3036, { variance: 0.08 });
  const navyClothFn = paint('silk', 0x233d68, { variance: 0.07 });
  const crimsonClothFn = paint('silk', 0x8f2429, { variance: 0.07 });
  const glassFn = paint('glaze', 0x8ab8cf, { variance: 0.07 });
  const foliageFn = makeToneNoise(0x3a6e34, 0x568d41, 131, 1);
  const glowFn = (x, y, z) => lerpColorHex(0xffc052, 0xffe8a3, hash2(x >> 1, y + z, 151));

  // 1. Civic Flagstone Apron & Grounding (minY === 0)
  fillBox(g, 6, 0, 6, 145, 2, 119, graniteXZ, 'stone');
  // Continuous low granite footing kerbs flush to exact even-odd bounds x:2..149, z:2..121
  fillBox(g, 2, 0, 44, 5, 1, 79, graniteXY, 'stone');
  fillBox(g, 146, 0, 44, 149, 1, 79, graniteXY, 'stone');
  fillBox(g, 56, 0, 2, 95, 1, 5, graniteXY, 'stone');
  fillBox(g, 48, 0, 120, 103, 1, 121, graniteXY, 'stone');
  pinFootprintBounds(g, 2, 149, 2, 121, cx, 61.5, graniteXY, 'stone');

  // Rusticated granite plinth raising grand municipal hall (y = 0..9)
  fillBox(g, 12, 0, 14, 139, 9, 92, graniteXY, 'stone');
  fillBox(g, 11, 8, 13, 140, 9, 93, limeTrimFn, 'ashlar');
  // Grand monumental front steps rising cleanly to portico landing (y = 9)
  fillBox(g, 26, 0, 93, 125, 9, 108, graniteXY, 'stone');
  fillBox(g, 25, 8, 92, 126, 9, 109, limeTrimFn, 'ashlar');
  fillBox(g, 50, 0, 109, 101, 6, 112, graniteXY, 'stone');
  fillBox(g, 50, 0, 113, 101, 4, 116, limeTrimFn, 'ashlar');
  fillBox(g, 50, 0, 117, 101, 2, 119, graniteXY, 'stone');
  // Stepped stone stair cheek walls
  fillBox(g, 43, 0, 109, 49, 10, 119, limeTrimFn, 'ashlar');
  fillBox(g, 102, 0, 109, 108, 10, 119, limeTrimFn, 'ashlar');
  // Flanking brass civic caged pedestal lamps on cheek walls
  drawPedestalBrazier(g, 45, 11, 114, 8, limeTrimFn, 'ashlar', ironFn, brassFn, glowFn, true);
  drawPedestalBrazier(g, 105, 11, 114, 8, limeTrimFn, 'ashlar', ironFn, brassFn, glowFn, true);
  // Manicured boxwood planters flanking grand staircase
  drawBoxwoodPlanter(g, 20, 108, 3, limeTrimFn, foliageFn, 0xe8b24c);
  drawBoxwoodPlanter(g, 131, 108, 3, limeTrimFn, foliageFn, 0xe8b24c);

  // Rear magistrate's entrance landing steps
  fillBox(g, 60, 0, 6, 91, 6, 13, graniteXY, 'stone');
  fillBox(g, 60, 0, 4, 91, 3, 7, limeTrimFn, 'ashlar');

  // 2. Main Two-Story Limestone Hall Body (y = 10..72, x = 14..137, z = 16..90)
  fillBox(g, 14, 10, 16, 137, 72, 90, limeXY, 'ashlar');
  fillBox(g, 14, 10, 16, 19, 72, 90, limeZY, 'ashlar');
  fillBox(g, 132, 10, 16, 137, 72, 90, limeZY, 'ashlar');

  // Hollow courtroom interior (floor y = 9!)
  g.clearBox(22, 10, 24, 129, 68, 84);
  // Checkered marble & slate courtroom floor
  fillBox(g, 22, 9, 24, 129, 9, 84, limeTrimFn, 'ashlar');
  for (let z = 24; z <= 84; z += 6) {
    for (let x = 22; x <= 128; x += 6) {
      if ((Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0) {
        fillBox(g, x, 9, z, Math.min(129, x + 5), 9, Math.min(84, z + 5), graniteXZ, 'stone');
      }
    }
  }
  // Crimson ceremonial runner leading from portal straight to magistrate's bench
  fillBox(g, 68, 10, 38, 83, 10, 88, crimsonClothFn, 'fabric');
  // Raised magistrate's bench visible through front doorway
  fillBox(g, 56, 10, 28, 95, 16, 38, oakFn, 'timber');
  fillBox(g, 64, 17, 30, 87, 25, 36, oakFn, 'timber');
  fillBox(g, 63, 25, 30, 88, 26, 37, brassFn, 'brass');
  // Twin interior spectator benches tucked clear of portal sightline
  fillBox(g, 34, 10, 48, 56, 16, 54, oakFn, 'timber');
  fillBox(g, 95, 10, 48, 117, 16, 54, oakFn, 'timber');

  // Corner rusticated quoins on all 4 corners
  drawCornerQuoins(g, 13, 15, 1, 1, 10, 72, limeTrimFn, 'ashlar');
  drawCornerQuoins(g, 138, 15, -1, 1, 10, 72, limeTrimFn, 'ashlar');
  drawCornerQuoins(g, 13, 91, 1, -1, 10, 72, limeTrimFn, 'ashlar');
  drawCornerQuoins(g, 138, 91, -1, -1, 10, 72, limeTrimFn, 'ashlar');

  // Horizontal belt stringcourse between 1F and 2F + upper dentil cornice
  fillBox(g, 12, 41, 14, 139, 43, 92, limeTrimFn, 'ashlar');
  fillBox(g, 11, 70, 13, 140, 73, 93, limeTrimFn, 'ashlar');
  for (let x = 14; x <= 136; x += 5) {
    fillBox(g, x, 68, 13, x + 2, 69, 15, plasterFn, 'plaster');
    fillBox(g, x, 68, 91, x + 2, 69, 93, plasterFn, 'plaster');
  }
  for (let z = 16; z <= 88; z += 5) {
    fillBox(g, 11, 68, z, 13, 69, z + 2, plasterFn, 'plaster');
    fillBox(g, 138, 68, z, 140, 69, z + 2, plasterFn, 'plaster');
  }

  // Rhythmic projecting recessed wall pilasters on all 4 elevations
  for (const px of [24, 46, 105, 127]) {
    fillBox(g, px - 2, 10, 89, px + 2, 70, 92, limeTrimFn, 'ashlar');
    fillBox(g, px - 3, 66, 89, px + 3, 69, 93, plasterFn, 'plaster');
    fillBox(g, px - 2, 10, 14, px + 2, 70, 17, limeTrimFn, 'ashlar');
    fillBox(g, px - 3, 66, 13, px + 3, 69, 17, plasterFn, 'plaster');
  }
  for (const pz of [28, 52, 76]) {
    fillBox(g, 12, 10, pz - 2, 15, 70, pz + 2, limeTrimFn, 'ashlar');
    fillBox(g, 11, 66, pz - 3, 15, 69, pz + 3, plasterFn, 'plaster');
    fillBox(g, 136, 10, pz - 2, 139, 70, pz + 2, limeTrimFn, 'ashlar');
    fillBox(g, 136, 66, pz - 3, 140, 69, pz + 3, plasterFn, 'plaster');
  }

  // 3. Pedimented Four-Column Portico & Unobstructed Double-Arch Portal (x = 60..91, y = 10..50!)
  // Clear unobstructed front portal passage straight through into atrium
  g.clearBox(60, 10, 82, 91, 50, 112);
  // Moulded stone portal jambs & keystone voussoir arch wrapping the 1.60m entry
  fillBox(g, 56, 10, 88, 59, 46, 93, limeTrimFn, 'ashlar');
  fillBox(g, 92, 10, 88, 95, 46, 93, limeTrimFn, 'ashlar');
  fillBox(g, 56, 51, 88, 95, 55, 93, limeTrimFn, 'ashlar');
  fillBox(g, 73, 51, 90, 78, 56, 94, brassFn, 'brass');
  // Open heavy dark-oak double courthouse doors swung inward cleanly outside x=60..91!
  fillBox(g, 57, 10, 76, 59, 48, 86, oakFn, 'timber');
  fillBox(g, 92, 10, 76, 94, 48, 86, oakFn, 'timber');
  fillBox(g, 57, 26, 78, 59, 28, 80, brassFn, 'brass');
  fillBox(g, 92, 26, 78, 94, 28, 80, brassFn, 'brass');

  // Four proud fluted limestone classical columns projecting forward at z = 104
  for (const colX of [31, 53, 98, 120]) {
    fillBox(g, colX - 4, 10, 100, colX + 4, 13, 108, limeTrimFn, 'ashlar');
    fillCylinder(g, colX, 104, 14, 54, 3.2, plasterFn, 'plaster');
    fillBox(g, colX - 4, 55, 100, colX + 4, 58, 108, limeTrimFn, 'ashlar');
    fillBox(g, colX - 3, 54, 101, colX + 3, 54, 107, brassFn, 'brass');
  }

  // Portico entablature beam & coffered soffit roof connecting columns back to facade
  fillBox(g, 24, 59, 90, 127, 64, 110, limeTrimFn, 'ashlar');
  fillBox(g, 24, 62, 109, 127, 63, 111, brassFn, 'brass');
  // Exposed timber beam ends (`endgrain`) recessed under portico soffit
  for (let x = 34; x <= 118; x += 12) {
    fillBox(g, x, 58, 92, x + 2, 59, 102, oakFn, 'timber');
    fillBox(g, x, 58, 103, x + 2, 59, 103, endgrainFn, 'endgrain');
  }

  // Classical triangular pediment with recessed tympanum & proud brass Scales of Justice relief!
  const pedPeakY = 86;
  const pedHalfW = 54;
  for (let y = 65; y <= pedPeakY; y += 1) {
    const t = (y - 65) / (pedPeakY - 65);
    const hw = Math.round(pedHalfW * (1 - t));
    // Solid pitched red-slate pediment roof behind cornice
    fillBox(g, Math.round(cx - hw - 1), y, 90, Math.round(cx + hw + 1), y, 108, redSlateX, 'tile');
    // Recessed ivory plaster tympanum face
    if (hw > 4 && y < pedPeakY - 3) {
      fillBox(g, Math.round(cx - hw + 3), y, 107, Math.round(cx + hw - 3), y, 108, plasterFn, 'plaster');
    }
    // Crisp projecting limestone raking cornice edges
    fillBox(g, Math.round(cx - hw - 2), y, 108, Math.round(cx - hw + 2), y, 111, limeTrimFn, 'ashlar');
    fillBox(g, Math.round(cx + hw - 2), y, 108, Math.round(cx + hw + 2), y, 111, limeTrimFn, 'ashlar');
  }
  drawScalesOfJusticeCrest(g, Math.floor(cx), 73, 108, brassFn, plasterFn);

  // Civic navy & crimson hanging banners seated cleanly on outer limestone pier faces
  drawWallBanner(g, 24, 62, 93, 1, 2, 17, navyClothFn, brassFn, ironFn, 'fabric');
  drawWallBanner(g, 127, 62, 93, 1, 2, 17, crimsonClothFn, brassFn, ironFn, 'fabric');

  // 4. Twin-Story Arched Leaded-Glass Hall Windows (`emissive_rune` + `glass`)
  const winOpts = {
    frameFn: oakFn,
    sillFn: limeTrimFn,
    glassFn,
    glowFn,
    sillMat: 'ashlar',
    frameMat: 'timber',
    arched: true,
    depth: 3,
    trimCol: brassFn,
    trimMat: 'brass',
  };
  // Front facade flanks (2 stories)
  for (const [wx0, wx1] of [[29, 41], [110, 122]]) {
    drawWindowZ(g, wx0, wx1, 18, 34, 90, 1, winOpts);
    drawWindowZ(g, wx0, wx1, 48, 63, 90, 1, winOpts);
  }
  // Rear facade flanks + 2F center rose-arch window + rear doorway
  for (const [wx0, wx1] of [[29, 41], [110, 122]]) {
    drawWindowZ(g, wx0, wx1, 18, 34, 16, -1, winOpts);
    drawWindowZ(g, wx0, wx1, 48, 63, 16, -1, winOpts);
  }
  drawWindowZ(g, 66, 85, 48, 64, 16, -1, winOpts);
  // Rear oak magistrate door
  g.clearBox(68, 10, 15, 83, 34, 21);
  fillBox(g, 66, 10, 14, 67, 36, 19, limeTrimFn, 'ashlar');
  fillBox(g, 84, 10, 14, 85, 36, 19, limeTrimFn, 'ashlar');
  fillBox(g, 66, 35, 14, 85, 38, 19, limeTrimFn, 'ashlar');
  fillBox(g, 68, 10, 18, 83, 34, 19, oakFn, 'timber');
  fillBox(g, 74, 20, 17, 77, 23, 17, brassFn, 'brass');

  // Side elevations (3 tall window bays x 2 stories!)
  for (const [wz0, wz1] of [[34, 46], [58, 70]]) {
    drawWindowX(g, wz0, wz1, 18, 34, 14, -1, winOpts);
    drawWindowX(g, wz0, wz1, 48, 63, 14, -1, winOpts);
    drawWindowX(g, wz0, wz1, 18, 34, 137, 1, winOpts);
    drawWindowX(g, wz0, wz1, 48, 63, 137, 1, winOpts);
  }

  // 5. Steep Red-Slate Hipped Roof (`tile`), Side Dormers & Stone End Chimneys
  const roofBaseY = 74;
  const roofH = 26;
  for (let dy = 0; dy <= roofH; dy += 1) {
    const t = dy / roofH;
    const x0 = Math.round(10 + 18 * t);
    const x1 = Math.round(141 - 18 * t);
    const z0 = Math.round(12 + 34 * t);
    const z1 = Math.round(94 - 34 * t);
    const y = roofBaseY + dy;
    fillBox(g, x0, y, z0, x1, y, z1, redSlateTop, 'tile');
    // Distinct Z/X facade slope shading
    fillBox(g, x0, y, z0, x1, y, z0 + 1, redSlateX, 'tile');
    fillBox(g, x0, y, z1 - 1, x1, y, z1, redSlateX, 'tile');
    fillBox(g, x0, y, z0, x0 + 1, y, z1, redSlateZ, 'tile');
    fillBox(g, x1 - 1, y, z0, x1, y, z1, redSlateZ, 'tile');
  }
  // Dark wrought-iron ridge cresting flanking cupola
  fillBox(g, 28, roofBaseY + roofH + 1, 52, 123, roofBaseY + roofH + 2, 56, ironFn, 'iron');
  for (let x = 30; x <= 122; x += 6) {
    fillBox(g, x, roofBaseY + roofH + 3, 53, x + 1, roofBaseY + roofH + 4, 55, brassFn, 'brass');
  }

  // Side gabled red-slate dormers projecting cleanly on front & rear roof slopes
  for (const dxCenter of [38, 113]) {
    // Front dormer (+Z)
    fillBox(g, dxCenter - 7, 76, 70, dxCenter + 7, 89, 86, plasterFn, 'plaster');
    fillBox(g, dxCenter - 5, 79, 86, dxCenter + 5, 86, 86, glowFn, 'emissive_rune');
    fillBox(g, dxCenter - 1, 79, 87, dxCenter, 86, 87, oakFn, 'timber');
    fillBox(g, dxCenter - 5, 82, 87, dxCenter + 5, 83, 87, oakFn, 'timber');
    for (let dy = 0; dy <= 7; dy += 1) {
      fillBox(g, dxCenter - 8 + dy, 89 + dy, 66, dxCenter + 8 - dy, 89 + dy, 89, redSlateX, 'tile');
    }
    // Rear dormer (-Z)
    fillBox(g, dxCenter - 7, 76, 20, dxCenter + 7, 89, 36, plasterFn, 'plaster');
    fillBox(g, dxCenter - 5, 79, 20, dxCenter + 5, 86, 20, glowFn, 'emissive_rune');
    fillBox(g, dxCenter - 1, 79, 19, dxCenter, 86, 19, oakFn, 'timber');
    fillBox(g, dxCenter - 5, 82, 19, dxCenter + 5, 83, 19, oakFn, 'timber');
    for (let dy = 0; dy <= 7; dy += 1) {
      fillBox(g, dxCenter - 8 + dy, 89 + dy, 17, dxCenter + 8 - dy, 89 + dy, 40, redSlateX, 'tile');
    }
  }

  // Twin dignified stone chimneys rising past roof slopes
  for (const chX of [18, 127]) {
    fillBox(g, chX, 70, 32, chX + 6, 108, 40, limeXY, 'ashlar');
    fillBox(g, chX - 1, 109, 31, chX + 7, 111, 41, limeTrimFn, 'ashlar');
    fillBox(g, chX + 1, 112, 33, chX + 3, 116, 35, redSlateX, 'tile');
    fillBox(g, chX + 4, 112, 37, chX + 5, 116, 39, redSlateX, 'tile');
  }

  // 6. Octagonal Brass Roof Bell-Cupola with Hanging Bronze Courthouse Bell (exact peak y = 147!)
  fillBox(g, 61, 95, 40, 90, 106, 69, limeTrimFn, 'ashlar');
  fillBox(g, 60, 105, 39, 91, 107, 70, brassFn, 'brass');
  // Octagonal belfry base collar
  fillOctagon(g, cx, czMain, 107, 110, 13.5, limeTrimFn, 'ashlar');
  // Eight open belfry corner piers supporting cupola eaves (hollow inside for bell!)
  for (let i = 0; i < 8; i += 1) {
    const ang = (i * Math.PI) / 4 + Math.PI / 8;
    const px = Math.round(cx + Math.cos(ang) * 11.2);
    const pz = Math.round(czMain + Math.sin(ang) * 11.2);
    fillBox(g, px - 1, 110, pz - 1, px + 2, 125, pz + 2, limeTrimFn, 'ashlar');
    fillBox(g, px - 1, 124, pz - 1, px + 2, 125, pz + 2, brassFn, 'brass');
  }
  // Belfry arched top collar beam + crossbeam holding the bronze bell
  fillOctagon(g, cx, czMain, 125, 127, 13.5, brassFn, 'brass', 8.5);
  fillBox(g, 65, 123, 53, 86, 125, 56, oakFn, 'timber');
  // Hanging hollow bronze courthouse bell (6-connected to beam y = 123!)
  fillBox(g, 74, 120, 53, 77, 124, 56, ironFn, 'iron');
  fillCylinder(g, cx, czMain, 118, 120, 4.0, darkBronzeFn, 'brass');
  fillCylinder(g, cx, czMain, 114, 117, 5.2, brassFn, 'brass', 2.6);
  fillCylinder(g, cx, czMain, 112, 113, 6.2, darkBronzeFn, 'brass', 3.4);
  // Clapper hung inside bell center (6-connected up to bell crown y = 119!)
  fillBox(g, 75, 111, 54, 76, 119, 55, ironFn, 'iron');

  // Ribbed octagonal brass cupola dome (y = 127..140)
  for (let dy = 0; dy <= 13; dy += 1) {
    const t = dy / 13;
    const r = Math.max(2.0, 14.2 * Math.cos(t * Math.PI * 0.48));
    fillOctagon(g, cx, czMain, 127 + dy, 127 + dy, r, dy % 3 === 0 ? darkBronzeFn : brassFn, 'brass');
  }
  // Crowning brass orb & 2x2 Morningstar spire finial reaching exact y = 147 (7.40m!)
  const fx = Math.floor(cx);
  const fz = Math.floor(czMain);
  fillBox(g, fx - 2, 140, fz - 2, fx + 3, 143, fz + 3, brassFn, 'brass');
  fillBox(g, fx, 143, fz, fx + 1, 147, fz + 1, brassFn, 'brass');
  // Crossed Morningstar arms near peak (2-vox thick 6-connected)
  fillBox(g, fx - 3, 144, fz, fx + 4, 145, fz + 1, brassFn, 'brass');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_courtyard_apron`,
      minX: -3.5,
      maxX: 3.5,
      minZ: -2.9,
      maxZ: 2.9,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_portico_landing`,
      minX: -2.5,
      maxX: 2.5,
      minZ: 1.5,
      maxZ: 2.4,
      topY: 0.5,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_courtroom_floor`,
      minX: -2.65,
      maxX: 2.65,
      minZ: -1.85,
      maxZ: 1.15,
      topY: 0.5,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_magistrate_dais`,
      minX: -1.0,
      maxX: 1.0,
      minZ: -1.65,
      maxZ: -1.15,
      topY: 0.85,
      bottomY: 0.5,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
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
  name: '晨星市政法院钟厅',
  nameEn: 'Morningstar Municipal Courthouse',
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
