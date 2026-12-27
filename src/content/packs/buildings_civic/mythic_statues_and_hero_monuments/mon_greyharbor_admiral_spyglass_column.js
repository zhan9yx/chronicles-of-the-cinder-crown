/**
 * @file src/content/packs/buildings_civic/mythic_statues_and_hero_monuments/mon_greyharbor_admiral_spyglass_column.js
 * Greyharbor Admiral Spyglass Column (`coastal_saltmarsh_harbor`, `kingdom_greyharbor_south`).
 *
 * Sculpted at VS = 0.05m (6.80m W x 10.20m H x 6.80m D -> 136 x 204 x 136 vox):
 * - Anchor-and-cannon-flanked octagonal coastal-granite plaza terrace inlaid with a 16-point
 *   mariner's compass rose, oak-carriage siege cannons, stacked iron shot pyramids, leaning
 *   fluked iron ship anchors, mooring bollards, and sparse wind-clipped coastal tufts
 * - Rostral column plinth with protruding ship-prow bronze rams and recessed victory plaques
 * - Soaring entasis-tapered fluted coastal-granite naval victory column bound with gilded-bronze
 *   laurel collars and topped by a stepped acanthus observation gallery
 * - Verdigris-bronze sculpted naval admiral in tricorn hat and wind-swept greatcoat raising a
 *   burnished brass spyglass beside a warm harbor beacon lamp (`emissive_rune`)
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBezierTube6,
  drawBronzePlaqueX,
  drawBronzePlaqueZ,
  drawCapsule6,
  drawFlutedColumn,
  drawLine6,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  fillOctPrism,
  finishMonumentHandle,
  hash2,
  hash3,
  makeToneNoise,
  octNorm,
  pinFootprintBounds,
  tintHeight,
} from './monument_helpers.js';

export const entryId = 'mon_greyharbor_admiral_spyglass_column';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const CANONICAL_SUB_BIOME_ID = 'coastal_saltmarsh_harbor';
export const ATLAS_BELT_ID = 'eastmere_lowlands';
export const POLITY_ID = 'kingdom_greyharbor_south';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'brass',
  'iron',
  'forged_metal',
  'sand',
  'foliage',
  'emissive_rune',
]);

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: `${entryId}_lower_oct_quay`,
    kind: 'harbor_terrace',
    walkable: true,
    topY: 0.25,
    bottomY: 0.0,
    minX: -3.3,
    maxX: 3.3,
    minZ: -3.3,
    maxZ: 3.3,
  }),
  Object.freeze({
    id: `${entryId}_upper_compass_deck`,
    kind: 'plaza_deck',
    walkable: true,
    topY: 0.5,
    bottomY: 0.25,
    minX: -2.8,
    maxX: 2.8,
    minZ: -2.8,
    maxZ: 2.8,
  }),
  Object.freeze({
    id: `${entryId}_admiral_gallery_balcony`,
    kind: 'gallery_deck',
    walkable: true,
    topY: 7.25,
    bottomY: 7.0,
    minX: -0.9,
    maxX: 0.9,
    minZ: -0.9,
    maxZ: 0.9,
  }),
]);

export const fluidContainers = Object.freeze([]);

function drawNavalCannon(g, x0, baseY, z0, dirX, dirZ, oakFn, endFn, gunFn, ironFn, brassFn) {
  // Stepped oak naval carriage angled toward diagonal seaward axis
  const perpX = -dirZ;
  const perpZ = dirX;
  const ax = x0;
  const az = z0;

  // Four sturdy iron-rimmed timber carriage wheels grounded on terrace with visible oak endgrain hubs
  for (const sSide of [-1, 1]) {
    for (const sFore of [-1, 1]) {
      const wx = ax + dirX * sFore * 5 + perpX * sSide * 5;
      const wz = az + dirZ * sFore * 5 + perpZ * sSide * 5;
      fillEllipsoid(g, wx, baseY + 2.5, wz, 2.5, 2.5, 2.5, ironFn, 'iron');
      fillEllipsoid(g, wx + perpX * sSide * 1.15, baseY + 2.5, wz + perpZ * sSide * 1.15, 1.5, 1.5, 1.5, endFn, 'endgrain');
    }
  }
  // Stepped oak gun-carriage body
  drawCapsule6(
    g,
    [ax - dirX * 7, baseY + 4, az - dirZ * 7],
    [ax + dirX * 6, baseY + 4, az + dirZ * 6],
    4.6,
    4.2,
    oakFn,
    'timber',
    0.85,
    1.0
  );
  // Cast gunmetal coastal siege barrel rising slightly seaward
  const bRear = [ax - dirX * 9, baseY + 8, az - dirZ * 9];
  const bTip = [ax + dirX * 14, baseY + 10.5, az + dirZ * 14];
  drawCapsule6(g, bRear, bTip, 3.1, 2.1, gunFn, 'forged_metal');
  // Cascabel rear ball & reinforcing brass astragal ring bands
  fillEllipsoid(g, bRear[0] - dirX * 2.5, bRear[1] - 0.5, bRear[2] - dirZ * 2.5, 2.0, 2.0, 2.0, gunFn, 'forged_metal');
  fillEllipsoid(g, ax + dirX * 12.5, baseY + 10.4, az + dirZ * 12.5, 2.4, 2.4, 2.4, brassFn, 'brass');
  fillEllipsoid(g, ax + dirX * 1.5, baseY + 9.0, az + dirZ * 1.5, 2.9, 2.9, 2.9, brassFn, 'brass');
  // Pyramid of stacked cast-iron cannonballs grounded on a timber shot-garland tray
  const sx = Math.round(ax - perpX * 8);
  const sz = Math.round(az - perpZ * 8);
  fillBox(g, sx - 3, baseY, sz - 3, sx + 3, baseY, sz + 3, oakFn, 'timber');
  for (const [ox, oz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    fillEllipsoid(g, sx + ox, baseY + 1.5, sz + oz, 1.5, 1.5, 1.5, gunFn, 'forged_metal');
  }
  fillEllipsoid(g, sx, baseY + 3.0, sz, 1.5, 1.5, 1.5, gunFn, 'forged_metal');
}

function drawShipAnchor(g, baseX, baseY, baseZ, sideSign, ironFn, oakFn, brassFn) {
  // Colossal leaning iron ship anchor resting against the column rostral plinth
  const topX = baseX - sideSign * 6;
  const topY = baseY + 30;
  // Thick iron anchor shank
  drawCapsule6(g, [baseX, baseY + 4, baseZ], [topX, topY, baseZ], 1.9, 1.6, ironFn, 'iron');
  // Wooden iron-bound cross-stock near top of shank
  drawLine6(g, topX - sideSign * 1, topY - 4, baseZ - 9, topX - sideSign * 1, topY - 4, baseZ + 9, oakFn, 'timber', 1.45);
  fillBox(g, Math.round(topX - sideSign * 1) - 1, topY - 5, baseZ - 10, Math.round(topX - sideSign * 1) + 1, topY - 3, baseZ - 8, brassFn, 'brass');
  fillBox(g, Math.round(topX - sideSign * 1) - 1, topY - 5, baseZ + 8, Math.round(topX - sideSign * 1) + 1, topY - 3, baseZ + 10, brassFn, 'brass');
  // Heavy iron anchor ring crowning shank
  for (let deg = 0; deg < 360; deg += 20) {
    const rad = (deg * Math.PI) / 180;
    const rx = Math.round(topX);
    const ry = Math.round(topY + 4 + Math.sin(rad) * 3.0);
    const rz = Math.round(baseZ + Math.cos(rad) * 3.0);
    fillBox(g, rx - 1, ry, rz, rx, ry + 1, rz + 1, brassFn, 'brass');
  }
  // Curved twin iron fluked arms welding cleanly onto deck at baseY
  drawBezierTube6(g, [baseX, baseY + 3, baseZ], [baseX + sideSign * 1, baseY + 1, baseZ - 8], [baseX + sideSign * 1, baseY + 7, baseZ - 11], [baseX, baseY + 12, baseZ - 9], 1.8, 1.4, ironFn, 'iron', 14);
  drawBezierTube6(g, [baseX, baseY + 3, baseZ], [baseX + sideSign * 1, baseY + 1, baseZ + 8], [baseX + sideSign * 1, baseY + 7, baseZ + 11], [baseX, baseY + 12, baseZ + 9], 1.8, 1.4, ironFn, 'iron', 14);
  // Triangular arrowhead fluke blades
  fillBox(g, Math.round(baseX) - 1, baseY + 10, baseZ - 11, Math.round(baseX) + 1, baseY + 14, baseZ - 8, ironFn, 'iron');
  fillBox(g, Math.round(baseX) - 1, baseY + 10, baseZ + 8, Math.round(baseX) + 1, baseY + 14, baseZ + 11, ironFn, 'iron');
}

function buildGrid() {
  const dimX = 144;
  const dimY = 212;
  const dimZ = 144;
  const cx = 71.5;
  const cz = 71.5;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Coastal granite, verdigris bronze patina, rubbed brass, gunmetal & warm beacon palette
  const seaStone = paint('ashlar', 0x5c666d, { plane: 'xz', courseH: 4, blockW: 12, blockD: 12, variance: 0.08 });
  const graniteColumn = paint('ashlar', 0xb7bec4, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.07 });
  const graniteDeck = paint('ashlar', 0xa4acb2, { plane: 'xz', courseH: 4, blockW: 10, blockD: 10, variance: 0.07 });
  const shellPlaster = paint('plaster', 0xdcdad2, { variance: 0.05 });
  const verdigrisBronze = (x, y, z) => {
    const base = paint('metal', 0x458b7c, { variance: 0.09 })(x, y, z);
    const mott = hash3(x >> 2, y >> 2, z >> 2, 163);
    return lerpColorHex(base, 0x2f6358, mott * 0.48);
  };
  const rubbedBrass = paint('metal', 0xd3a54c, { variance: 0.07 });
  const ironFn = paint('metal', 0x353b44, { variance: 0.07 });
  const gunmetalFn = paint('metal', 0x242830, { variance: 0.06 });
  const oakFn = paint('timber', 0x614228, { plane: 'xy', variance: 0.07 });
  const endgrainFn = paint('endgrain', 0x8f6b47, { variance: 0.07 });
  const hempSand = makeToneNoise(0xc1ad88, 0xd4c19a, 61, 2);
  const seaThrift = makeToneNoise(0x416e4e, 0x699464, 97, 2);
  const beaconGlow = (x, y, z) => lerpColorHex(0xffab33, 0xfff0a0, Math.min(1, 0.4 + ((y % 5) / 4) * 0.4 + hash3(x, y, z, 23) * 0.2));

  // =========================================================================
  // 1. Anchor-and-Cannon-Flanked Octagonal Coastal Plaza Terrace (y = 0..9)
  // =========================================================================
  fillOctPrism(g, cx, cz, 0, 2, 67, (x, y, z) => tintHeight(seaStone(x, y, z), y, 0, 4, 0.84, 1.0), 'stone');
  fillOctPrism(g, cx, cz, 3, 4, 66, (x, y, z) => {
    const on = octNorm(x - cx, z - cz, 66);
    return on > 0.945 ? shellPlaster(x, y, z) : graniteDeck(x, y, z);
  }, 'ashlar');
  // Upper octagonal parade deck (y = 5..9)
  fillOctPrism(g, cx, cz, 5, 7, 57, (x, y, z) => tintHeight(seaStone(x, y, z), y, 5, 9, 0.88, 1.03), 'stone');
  fillOctPrism(g, cx, cz, 8, 9, 56, graniteDeck, 'ashlar');
  fillOctPrism(g, cx, cz, 9, 9, 56.5, shellPlaster, 'plaster', 53.5);

  // Bold 16-point mariner's compass rose inlaid into parade deck
  for (let z = 18; z <= 125; z += 1) {
    for (let x = 18; x <= 125; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const d = Math.hypot(dx, dz);
      if (d < 20 || d > 51) continue;
      const ang = Math.atan2(dz, dx);
      const star8 = Math.abs(Math.sin(ang * 4));
      if (star8 < 0.08 && d < 48) {
        g.set(x, 9, z, d > 36 ? rubbedBrass(x, 9, z) : shellPlaster(x, 9, z), d > 36 ? 'brass' : 'plaster');
      } else if (Math.abs(d - 49) < 1.3) {
        g.set(x, 9, z, rubbedBrass(x, 9, z), 'brass');
      }
    }
  }

  // Front grand coastal stone stairs (+Z)
  fillBox(g, 56, 0, 126, 87, 4, 139, graniteDeck, 'ashlar');
  fillBox(g, 58, 5, 118, 85, 9, 129, graniteDeck, 'ashlar');
  // Subtle harbor marker bollards flanking the front steps
  for (const sx of [52, 91]) {
    fillCylinder(g, sx, 132, 0, 12, 3.2, seaStone, 'stone');
    fillCylinder(g, sx, 132, 13, 14, 3.6, verdigrisBronze, 'brass');
    fillBox(g, sx - 1, 15, 131, sx + 1, 18, 133, beaconGlow, 'emissive_rune');
    fillCylinder(g, sx, 132, 19, 20, 3.2, verdigrisBronze, 'brass');
  }

  // Exact even-odd aligned footprint pins guaranteeing 0.00% drift & minY === 0
  pinFootprintBounds(g, 4, 139, 4, 139, cx, cz, seaStone, 'stone');

  // Wind-clipped coastal sea-thrift tufts tucked along stone seawall joints
  for (const [tx, tz] of [[18, 114], [125, 114], [18, 29], [125, 29], [12, 52], [131, 52]]) {
    fillEllipsoid(g, tx, 5, tz, 4.2, 2.0, 3.8, hempSand, 'sand');
    fillEllipsoid(g, tx, 7, tz, 3.4, 2.2, 3.2, seaThrift, 'foliage');
  }

  // Rear heavy carved mooring bollards wrapped in thick coiled hemp rope (`sand`)
  for (const [bx, bz] of [[38, 33], [105, 33]]) {
    fillCylinder(g, bx, bz, 10, 19, 3.6, ironFn, 'iron');
    fillCylinder(g, bx, bz, 20, 21, 4.8, ironFn, 'iron');
    fillCylinder(g, bx, bz, 11, 15, 5.2, hempSand, 'sand', 3.4);
  }

  // Two flanking cast-iron coastal siege cannons on oak naval carriages aimed seaward (+Z/+/-X)
  drawNavalCannon(g, 37, 10, 104, -0.707, 0.707, oakFn, endgrainFn, gunmetalFn, ironFn, rubbedBrass);
  drawNavalCannon(g, 106, 10, 104, 0.707, 0.707, oakFn, endgrainFn, gunmetalFn, ironFn, rubbedBrass);

  // =========================================================================
  // 2. Rostral Naval Victory Plinth & Leaning Ship Anchors (y = 10..47)
  // =========================================================================
  fillBox(g, 48, 10, 48, 95, 15, 95, (x, y, z) => tintHeight(seaStone(x, y, z), y, 10, 15, 0.86, 1.02), 'stone');
  fillBox(g, 50, 16, 50, 93, 18, 93, shellPlaster, 'plaster');
  fillBox(g, 53, 19, 53, 90, 41, 90, (x, y, z) => tintHeight(graniteColumn(x, y, z), y, 19, 41, 0.9, 1.04), 'ashlar');

  // Sculpted naval bronze ship-prow rostra projecting from cardinal faces
  for (const [dx, dz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
    const px0 = cx + dx * 21;
    const pz0 = cz + dz * 21;
    const px1 = cx + dx * 27;
    const pz1 = cz + dz * 27;
    drawCapsule6(g, [px0, 26, pz0], [px1, 29, pz1], 3.8, 1.6, verdigrisBronze, 'brass', 0.9, 1.0);
    fillEllipsoid(g, px1, 29.5, pz1, 2.0, 2.0, 2.0, rubbedBrass, 'brass');
  }

  // Commemorative bronze victory plaques on plinth faces
  drawBronzePlaqueZ(g, cx, 31, 40, 90, 1, 11, rubbedBrass, gunmetalFn, verdigrisBronze);
  drawBronzePlaqueZ(g, cx, 31, 40, 53, -1, 11, rubbedBrass, gunmetalFn, verdigrisBronze);
  drawBronzePlaqueX(g, cz, 31, 40, 90, 1, 11, rubbedBrass, gunmetalFn, verdigrisBronze);
  drawBronzePlaqueX(g, cz, 31, 40, 53, -1, 11, rubbedBrass, gunmetalFn, verdigrisBronze);

  // Two colossal fluked iron ship anchors leaning symmetrically against the pedestal flanks!
  drawShipAnchor(g, 43, 10, 71, -1, ironFn, oakFn, rubbedBrass);
  drawShipAnchor(g, 100, 10, 71, 1, ironFn, oakFn, rubbedBrass);

  // Heavy stepped plinth cornice (y = 42..47)
  fillBox(g, 50, 42, 50, 93, 44, 93, shellPlaster, 'plaster');
  fillBox(g, 52, 45, 52, 91, 46, 91, verdigrisBronze, 'brass');
  fillCylinder(g, cx, cz, 47, 48, 16.5, seaStone, 'stone');

  // =========================================================================
  // 3. Fluted Coastal-Granite Naval Victory Column (y = 49..145)
  // =========================================================================
  // Attic torus base
  fillCylinder(g, cx, cz, 49, 51, 15.8, shellPlaster, 'plaster');
  fillCylinder(g, cx, cz, 52, 53, 14.2, rubbedBrass, 'brass');
  fillCylinder(g, cx, cz, 54, 55, 13.5, shellPlaster, 'plaster');

  // Soaring entasis-tapered fluted coastal-granite shaft (12 flutes!)
  drawFlutedColumn(g, cx, cz, 56, 126, 12.6, 10.4, 12, (x, y, z) => tintHeight(graniteColumn(x, y, z), y, 56, 126, 0.9, 1.06), 'ashlar');

  // Raised gilded-bronze laurel & cable collar bands dividing the soaring column shaft
  for (const bandY of [78, 104]) {
    fillCylinder(g, cx, cz, bandY, bandY + 2, 12.8 - (bandY - 56) * 0.03, verdigrisBronze, 'brass', 9.0);
    fillCylinder(g, cx, cz, bandY + 1, bandY + 1, 13.2 - (bandY - 56) * 0.03, rubbedBrass, 'brass', 11.2);
  }

  // Stepped Corinthian / rope-volute capital & octagonal observation gallery (y = 127..145)
  fillCylinder(g, cx, cz, 127, 129, 12.2, verdigrisBronze, 'brass');
  for (let y = 130; y <= 138; y += 1) {
    const t = (y - 130) / 8;
    const rad = 11.6 + t * 6.8;
    fillOctPrism(g, cx, cz, y, y, rad, y % 2 === 0 ? shellPlaster : graniteColumn, y % 2 === 0 ? 'plaster' : 'ashlar');
  }
  // Ornate brass corner volute brackets supporting the gallery overhang
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    drawLine6(g, cx + sx * 9, 128, cz + sz * 9, cx + sx * 14, 138, cz + sz * 14, rubbedBrass, 'brass', 1.5);
  }
  // Gallery deck (y = 139..142) & sculpted parapet rail (y = 143..146)
  fillOctPrism(g, cx, cz, 139, 141, 19.2, seaStone, 'stone');
  fillOctPrism(g, cx, cz, 142, 142, 19.8, shellPlaster, 'plaster');
  fillOctPrism(g, cx, cz, 143, 145, 19.4, graniteColumn, 'ashlar', 17.0);
  fillOctPrism(g, cx, cz, 146, 146, 19.8, verdigrisBronze, 'brass', 16.6);

  // =========================================================================
  // 4. Verdigris-Bronze Admiral & Warm Harbor Beacon Lamp (y = 143..203)
  // =========================================================================
  // Carved octagonal stone admiral plinth atop gallery deck
  fillOctPrism(g, cx + 2, cz, 143, 147, 7.2, seaStone, 'stone');
  fillOctPrism(g, cx + 2, cz, 148, 148, 7.6, rubbedBrass, 'brass');

  const ax = cx + 2.5;
  const az = cz + 0.5;

  // High cuffed sea-boots planted firmly in heroic stance (y = 149..164)
  for (const side of [-1, 1]) {
    const bx = ax + side * 3.6;
    const bz = az + (side > 0 ? 1.8 : -1.2);
    drawCapsule6(g, [bx, 149, bz], [ax + side * 3.0, 165, az], 2.5, 2.7, verdigrisBronze, 'brass');
    fillCylinder(g, bx, bz + 0.5, 149, 151, 3.0, verdigrisBronze, 'brass');
  }

  // Wind-swept flared naval greatcoat tails billowing back toward -Z
  for (let i = -2; i <= 2; i += 1) {
    drawBezierTube6(
      g,
      [ax + i * 2.2, 168, az - 2.0],
      [ax + i * 2.8, 160, az - 6.0],
      [ax + i * 3.4, 153, az - 8.5],
      [ax + i * 3.4, 149, az - 9.0],
      2.2,
      2.0,
      verdigrisBronze,
      'brass',
      14
    );
  }
  // Anchor billowing coat hem cleanly back onto admiral stone pedestal
  fillBox(g, Math.round(ax - 6), 148, Math.round(az - 9), Math.round(ax + 6), 150, Math.round(az - 4), verdigrisBronze, 'brass');

  // Double-breasted verdigris-bronze naval frock coat with rubbed-brass belt, flush buttons & lapels
  drawCapsule6(g, [ax, 164, az], [ax, 182, az + 0.5], 5.6, 6.8, verdigrisBronze, 'brass', 1.0, 0.78);
  fillCylinder(g, ax, az + 0.5, 167, 169, 6.2, rubbedBrass, 'brass'); // wide sash belt
  // Double row of gleaming rubbed-brass buttons seated directly into coat front
  for (let by = 171; by <= 180; by += 3) {
    fillBox(g, Math.round(ax - 2), by, Math.round(az + 4), Math.round(ax - 1), by, Math.round(az + 5.8), rubbedBrass, 'brass');
    fillBox(g, Math.round(ax + 1), by, Math.round(az + 4), Math.round(ax + 2), by, Math.round(az + 5.8), rubbedBrass, 'brass');
  }
  // Upturned admiral collar & broad fringed brass shoulder epaulets
  fillCylinder(g, ax, az + 0.5, 182, 185, 4.4, verdigrisBronze, 'brass');
  for (const side of [-1, 1]) {
    fillEllipsoid(g, ax + side * 7.6, 182, az + 0.5, 3.6, 2.2, 3.8, rubbedBrass, 'brass');
  }

  // Sculpted resolute admiral head & iconic broad naval tricorn/bicorn hat (top at odd y = 203!)
  fillEllipsoid(g, ax, 190, az + 1.0, 4.2, 5.0, 4.4, verdigrisBronze, 'brass');
  // Prominent jaw/beard & brow nose
  fillBox(g, Math.round(ax - 2), 186, Math.round(az + 3), Math.round(ax + 2), 189, Math.round(az + 5.5), verdigrisBronze, 'brass');
  // Broad iconic naval tricorn hat with raised brass cockade crest
  fillEllipsoid(g, ax, 195.5, az + 0.5, 9.2, 2.4, 5.8, verdigrisBronze, 'brass');
  fillEllipsoid(g, ax, 198.5, az + 0.5, 6.2, 3.4, 4.0, verdigrisBronze, 'brass');
  // Raised gilded crest trim along front bicorn curve (exact odd y = 203 crown cap!)
  fillBox(g, Math.round(ax - 5), 197, Math.round(az + 2), Math.round(ax + 5), 200, Math.round(az + 3.5), rubbedBrass, 'brass');
  fillBox(g, Math.round(ax - 1), 200, Math.round(az), Math.round(ax + 1), 203, Math.round(az + 2), rubbedBrass, 'brass');
  // Ensure even-odd aligned 2x2x2 finial block hits odd y = 203 (10.20m!)
  fillBox(g, 74, 202, 72, 75, 203, 73, rubbedBrass, 'brass');

  // Left arm braced steadily on brass-hilted naval cutlass/sabre at left hip
  drawCapsule6(g, [ax - 7.0, 181, az + 0.5], [ax - 9.5, 173, az + 1.5], 2.5, 2.1, verdigrisBronze, 'brass');
  drawCapsule6(g, [ax - 9.5, 173, az + 1.5], [ax - 7.0, 167, az + 3.0], 2.1, 1.9, verdigrisBronze, 'brass');
  // Sabre scabbard angled backward-downward into pedestal rail for clean silhouette & stability
  drawLine6(g, ax - 7.0, 167, az + 3.0, ax - 9.0, 152, az - 5.5, ironFn, 'iron', 1.15);
  fillEllipsoid(g, ax - 7.0, 168, az + 3.8, 2.0, 1.8, 2.2, rubbedBrass, 'brass');

  // Right arm raised forward holding gleaming telescoping burnished-brass spyglass toward horizon (+Z)!
  drawCapsule6(g, [ax + 7.0, 181, az + 0.5], [ax + 10.2, 184, az + 5.5], 2.5, 2.1, verdigrisBronze, 'brass');
  drawCapsule6(g, [ax + 10.2, 184, az + 5.5], [ax + 5.5, 188, az + 8.5], 2.1, 1.9, verdigrisBronze, 'brass');
  // Thick telescoping brass spyglass (2-vox+ radius so it survives LOD1 cleanly!)
  drawCapsule6(g, [ax + 2.5, 189.5, az + 5.0], [ax + 4.8, 191.5, az + 16.5], 1.7, 2.3, rubbedBrass, 'brass');
  // Flared brass lens collar & ring accents
  fillEllipsoid(g, ax + 4.8, 191.5, az + 16.0, 2.6, 2.6, 1.8, rubbedBrass, 'brass');

  // Warm Harbor Beacon Lamp perched on a sculpted verdigris-brass stanchion braced to pedestal!
  const lx = cx - 10.5;
  const lz = cz + 4.5;
  fillCylinder(g, lx, lz, 143, 169, 2.0, verdigrisBronze, 'brass');
  fillCylinder(g, lx, lz, 143, 147, 3.2, ironFn, 'iron');
  drawLine6(g, lx + 2, 148, lz - 1, cx - 3, 146, cz, verdigrisBronze, 'brass', 1.3);
  fillCylinder(g, lx, lz, 170, 171, 4.4, rubbedBrass, 'brass');
  // Caged octagonal harbor beacon lantern housing (3x6x3 glowing core!)
  fillBox(g, Math.round(lx - 2), 172, Math.round(lz - 2), Math.round(lx + 2), 179, Math.round(lz + 2), beaconGlow, 'emissive_rune');
  for (const [ox, oz] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) {
    fillBox(g, Math.round(lx + ox), 171, Math.round(lz + oz), Math.round(lx + ox), 180, Math.round(lz + oz), ironFn, 'iron');
  }
  fillBox(g, Math.round(lx - 3), 180, Math.round(lz - 3), Math.round(lx + 3), 181, Math.round(lz + 3), verdigrisBronze, 'brass');
  fillBox(g, Math.round(lx - 2), 182, Math.round(lz - 2), Math.round(lx + 2), 184, Math.round(lz + 2), verdigrisBronze, 'brass');
  fillBox(g, Math.round(lx - 1), 185, Math.round(lz - 1), Math.round(lx + 1), 188, Math.round(lz + 1), rubbedBrass, 'brass');

  return g;
}

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishMonumentHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    aoStrength: 1.0,
    heightGroundShade: 0.12,
  });
}
