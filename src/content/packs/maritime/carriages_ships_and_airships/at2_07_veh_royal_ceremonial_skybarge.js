/**
 * Royal Ceremonial Skybarge -- c11_veh_royal_ceremonial_skybarge
 * Wave S2W7-P2-02 (V-AIR, real-world human 1.76m scale at VS = 0.0625m)
 *
 * Dimensions: L = 20.0m (segmented bow 6.0m / mid 8.0m / stern 6.0m), beam = 5.5m, H = 6.25m.
 * Walkable ceremonial deck: floor y = 0.75m, canopy arch underside y = 3.25m (headroom 2.50m >= 2.2m).
 * Dry hollow ballast hull (fluidContainers closedShell: true, initialMass: 0).
 * Preserves furnishingMeta.storageProfile.slots === sum(storage port slots) = 12.
 * Pure-data XPBD canopy/sails (clothParts) + riggingLines + windPropulsion.
 * Strictly zero `three` imports, zero top-level eager build(), zero static water voxels.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_veh_royal_ceremonial_skybarge';

const VS = 0.0625;
const SURFACE_TOP_Y = 0.75;
const MATERIAL_KEYS = Object.freeze(['timber', 'iron', 'brass', 'silk', 'stone']);

const P = Object.freeze({
  hullDark: 0x3b2314,
  hullMain: 0x6b3e26,
  whitewood: 0xede8dc,
  ivoryTrim: 0xd6cfc0,
  deckPlank: 0xa67c52,
  brassTrim: 0xd97706,
  goldBright: 0xfacc15,
  royalBlue: 0x1e3c78,
  silkRoyal: 0x9f1239,
  silkGold: 0xf0e0b2,
  ironDark: 0x1e293b,
  aetherCyan: 0x56d8f2,
  stoneBalast: 0x64748b,
});

function makeGrid(sx, sy, sz) {
  return new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VS, materialKeys: [...MATERIAL_KEYS] });
}

function buildBow(options) {
  // 6.0m long (z: 96 vox), 5.5m wide (x: 88 vox), 4.75m tall (y: 76 vox)
  const g = makeGrid(88, 76, 96);
  const cx = 44;
  const timber = paint('timber', P.hullMain);
  const darkWood = paint('timber', P.hullDark);
  const whiteTrim = paint('timber', P.whitewood);
  const deck = paint('timber', P.deckPlank);
  const brass = paint('metal', P.brassTrim);
  const gold = paint('metal', P.goldBright);
  const bluePanel = paint('ashlar', P.royalBlue);
  const carpet = paint('silk', P.silkRoyal);

  for (let z = 0; z < 96; z++) {
    const t = z / 95;
    const hw = Math.max(4, Math.round(4 + 36 * Math.pow(t, 0.72)));
    const keelY = Math.round(14 - 12 * Math.pow(t, 0.8));
    const gunY = Math.round(28 + 4 * t);
    g.box(cx - hw, keelY, z, cx + hw, keelY + 4, z, darkWood, 'timber');
    if (z <= 5 || hw <= 7) {
      // Solid sealed oak prow stempost (zero vertical centerline gap behind gold prow post!)
      g.box(cx - hw, keelY + 4, z, cx + hw, gunY, z, timber, 'timber');
      g.box(cx - 2, keelY + 4, z, cx + 2, gunY + 2, z, brass, 'brass');
    } else {
      g.box(cx - hw, keelY + 4, z, cx - hw + 3, gunY, z, timber, 'timber');
      g.box(cx + hw - 3, keelY + 4, z, cx + hw, gunY, z, timber, 'timber');
    }
    // Royal blue upper hull paneling & ivory molding rail
    if (gunY > keelY + 10) {
      g.box(cx - hw, gunY - 7, z, cx - hw + 1, gunY - 2, z, bluePanel, 'timber');
      g.box(cx + hw - 1, gunY - 7, z, cx + hw, gunY - 2, z, bluePanel, 'timber');
      g.box(cx - hw, gunY - 2, z, cx - hw + 2, gunY, z, whiteTrim, 'timber');
      g.box(cx + hw - 2, gunY - 2, z, cx + hw, gunY, z, whiteTrim, 'timber');
    }
    if (hw > 6) {
      g.box(cx - hw + 3, 11, z, cx + hw - 3, 12, z, deck, 'timber');
      if (hw > 14) {
        g.box(cx - 8, 12, z, cx + 8, 12, z, carpet, 'silk');
      }
    }
    if (z % 8 === 0) {
      g.box(cx - hw - 1, gunY - 4, z, cx - hw, gunY + 2, z + 2, brass, 'brass');
      g.box(cx + hw, gunY - 4, z, cx + hw + 1, gunY + 2, z + 2, brass, 'brass');
      // Baluster stanchions along foredeck rail
      if (hw > 10) {
        g.box(cx - hw + 2, gunY, z, cx - hw + 3, gunY + 6, z + 1, whiteTrim, 'timber');
        g.box(cx + hw - 3, gunY, z, cx + hw - 2, gunY + 6, z + 1, whiteTrim, 'timber');
      }
    }
    if (hw > 10) {
      g.box(cx - hw + 2, gunY + 5, z, cx - hw + 3, gunY + 6, z, gold, 'brass');
      g.box(cx + hw - 3, gunY + 5, z, cx + hw - 2, gunY + 6, z, gold, 'brass');
    }
  }
  // Foredeck ceremonial mooring bollards & gilded lantern posts
  for (const sx of [-16, 16]) {
    g.box(cx + sx - 2, 12, 62, cx + sx + 2, 22, 66, darkWood, 'timber');
    g.box(cx + sx - 3, 21, 61, cx + sx + 3, 23, 67, brass, 'brass');
  }
  // Ceremonial gilded bowsprit, sculpted crest & aether beacon crystal
  strand(g, [[cx, 26, 28], [cx, 44, 2]], brass, 2.2, 'brass');
  strand(g, [[cx - 6, 28, 36], [cx, 38, 10]], gold, 1.2, 'brass');
  strand(g, [[cx + 6, 28, 36], [cx, 38, 10]], gold, 1.2, 'brass');
  g.box(cx - 5, 24, 18, cx + 5, 36, 28, gold, 'brass');
  g.box(cx - 2, 36, 12, cx + 2, 42, 16, paint('ashlar', P.aetherCyan), 'stone');

  options.inspectGrid?.(g, 'bow');
  return buildCraftAssetHandle(`${entryId}_bow`, g, { lodLevel: options.lodLevel ?? 0, pivotOrigin: 'feet_bottom_center' });
}

function buildMid(options) {
  // 8.0m long (z: 128 vox), 5.5m wide (x: 88 vox), 6.25m tall (y: 100 vox)
  const g = makeGrid(88, 100, 128);
  const cx = 44;
  const hw = 40;
  const timber = paint('timber', P.hullMain);
  const darkWood = paint('timber', P.hullDark);
  const whiteTrim = paint('timber', P.whitewood);
  const ivory = paint('timber', P.ivoryTrim);
  const deck = paint('timber', P.deckPlank);
  const brass = paint('metal', P.brassTrim);
  const gold = paint('metal', P.goldBright);
  const iron = paint('metal', P.ironDark);
  const bluePanel = paint('ashlar', P.royalBlue);
  const carpet = paint('silk', P.silkRoyal);
  const aether = paint('ashlar', P.aetherCyan);

  // Keel & dry hollow ballast hull
  g.box(cx - hw + 4, 2, 0, cx + hw - 4, 6, 127, iron, 'iron');
  g.box(cx - hw, 6, 0, cx + hw, 11, 127, darkWood, 'timber');
  // Walkable ceremonial deck at y = 12 (0.75m) with royal crimson runner carpet & ivory borders
  g.box(cx - hw + 3, 11, 0, cx + hw - 3, 12, 127, deck, 'timber');
  g.box(cx - 10, 12, 0, cx + 10, 12, 127, carpet, 'silk');
  g.box(cx - 11, 12, 0, cx - 10, 12, 127, gold, 'brass');
  g.box(cx + 10, 12, 0, cx + 11, 12, 127, gold, 'brass');
  // Flared gunwales with royal blue panels, gold molding, and carved balustrade arcade
  g.box(cx - hw, 11, 0, cx - hw + 3, 30, 127, timber, 'timber');
  g.box(cx + hw - 3, 11, 0, cx + hw, 30, 127, timber, 'timber');
  g.box(cx - hw, 20, 0, cx - hw + 1, 26, 127, bluePanel, 'timber');
  g.box(cx + hw - 1, 20, 0, cx + hw, 26, 127, bluePanel, 'timber');
  g.box(cx - hw - 1, 27, 0, cx - hw, 31, 127, brass, 'brass');
  g.box(cx + hw, 27, 0, cx + hw + 1, 31, 127, brass, 'brass');
  for (let bz = 4; bz < 124; bz += 8) {
    g.box(cx - hw + 1, 30, bz, cx - hw + 2, 37, bz + 1, whiteTrim, 'timber');
    g.box(cx + hw - 2, 30, bz, cx + hw - 1, 37, bz + 1, whiteTrim, 'timber');
    g.box(cx - hw - 1, 14, bz, cx - hw, 19, bz + 2, ivory, 'timber');
    g.box(cx + hw, 14, bz, cx + hw + 1, 19, bz + 2, ivory, 'timber');
  }
  g.box(cx - hw + 1, 36, 0, cx - hw + 3, 38, 127, gold, 'brass');
  g.box(cx + hw - 3, 36, 0, cx + hw - 1, 38, 127, gold, 'brass');

  // Side brass aether-levitation wing fins with ribbed struts & glowing crystal conduit strips
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? 0 : cx + hw;
    const x1 = side < 0 ? cx - hw : 87;
    g.box(x0, 16, 32, x1, 20, 96, brass, 'brass');
    g.box(x0, 17, 40, x1, 19, 88, gold, 'brass');
    for (let rz = 36; rz <= 92; rz += 8) {
      g.box(x0, 15, rz, x1, 21, rz + 1, iron, 'iron');
    }
    g.box(side < 0 ? 1 : 85, 17, 44, side < 0 ? 2 : 86, 19, 84, aether, 'stone');
  }

  // Ceremonial canopy fluted columns, decorative capitals, spandrel brackets & arched trusses (headroom = 2.50m >= 2.2m)
  for (const pz of [20, 50, 78, 108]) {
    for (const side of [-1, 1]) {
      const px = side < 0 ? cx - hw + 4 : cx + hw - 8;
      g.box(px - 1, 12, pz - 1, px + 5, 16, pz + 5, ivory, 'timber');
      g.box(px, 16, pz, px + 4, 52, pz + 4, brass, 'brass');
      g.box(px - 1, 49, pz - 1, px + 5, 53, pz + 5, gold, 'brass');
    }
    g.box(cx - hw + 4, 52, pz, cx + hw - 4, 56, pz + 4, brass, 'brass');
    g.box(cx - hw + 8, 50, pz + 1, cx - hw + 16, 52, pz + 3, gold, 'brass');
    g.box(cx + hw - 16, 50, pz + 1, cx + hw - 8, 52, pz + 3, gold, 'brass');
  }
  // Longitudinal carved cornice beams along canopy eaves
  g.box(cx - hw + 4, 53, 16, cx - hw + 8, 57, 114, ivory, 'timber');
  g.box(cx + hw - 8, 53, 16, cx + hw - 4, 57, 114, ivory, 'timber');
  // Central canopy ridge, gilded signal mast & full-width upper sail yardarm at z = 0.0 (y = 5.75..5.94m)
  g.box(cx - 3, 52, 16, cx + 3, 57, 112, darkWood, 'timber');
  g.box(cx - 4, 56, 60, cx + 4, 96, 68, darkWood, 'timber');
  g.box(cx - 5, 90, 59, cx + 5, 96, 69, gold, 'brass');
  g.box(cx - 36, 91, 62, cx + 36, 94, 66, darkWood, 'timber');
  g.box(cx - 38, 91, 62, cx - 36, 94, 66, gold, 'brass');
  g.box(cx + 36, 91, 62, cx + 38, 94, 66, gold, 'brass');

  // Helm pedestal (forward), royal throne dais (aft), port regalia pedestal & starboard decree lectern
  g.box(cx - 5, 12, 10, cx + 5, 28, 18, darkWood, 'timber');
  g.box(cx - 7, 26, 12, cx + 7, 34, 16, brass, 'brass');
  // Port regalia display plinth & starboard decree lectern
  g.box(cx - 22, 12, 34, cx - 12, 24, 44, ivory, 'timber');
  g.box(cx - 21, 24, 35, cx - 13, 26, 43, gold, 'brass');
  g.box(cx + 12, 12, 34, cx + 22, 24, 44, ivory, 'timber');
  g.box(cx + 13, 24, 35, cx + 21, 26, 43, gold, 'brass');
  // Royal throne dais
  g.box(cx - 12, 12, 84, cx + 12, 17, 104, ivory, 'timber');
  g.box(cx - 8, 17, 94, cx + 8, 34, 102, darkWood, 'timber');
  g.box(cx - 7, 20, 93, cx + 7, 31, 95, carpet, 'silk');
  g.box(cx - 9, 33, 94, cx + 9, 36, 103, gold, 'brass');
  // Twin royal storage chests & under-hull locker hatch coaming
  g.box(cx - hw + 8, 12, 48, cx - hw + 20, 24, 68, darkWood, 'timber');
  g.box(cx + hw - 20, 12, 48, cx + hw - 8, 24, 68, darkWood, 'timber');
  g.box(cx - hw + 8, 23, 48, cx - hw + 20, 25, 68, brass, 'brass');
  g.box(cx + hw - 20, 23, 48, cx + hw - 8, 25, 68, brass, 'brass');
  g.box(cx - hw + 10, 16, 47, cx - hw + 18, 20, 48, gold, 'brass');
  g.box(cx + hw - 18, 16, 47, cx + hw - 10, 20, 48, gold, 'brass');

  options.inspectGrid?.(g, 'mid');
  return buildCraftAssetHandle(`${entryId}_mid`, g, { lodLevel: options.lodLevel ?? 0, pivotOrigin: 'feet_bottom_center' });
}

function buildStern(options) {
  // 6.0m long (z: 96 vox), 5.5m wide (x: 88 vox), 5.0m tall (y: 80 vox)
  const g = makeGrid(88, 80, 96);
  const cx = 44;
  const timber = paint('timber', P.hullMain);
  const darkWood = paint('timber', P.hullDark);
  const whiteTrim = paint('timber', P.whitewood);
  const deck = paint('timber', P.deckPlank);
  const brass = paint('metal', P.brassTrim);
  const gold = paint('metal', P.goldBright);
  const bluePanel = paint('ashlar', P.royalBlue);
  const carpet = paint('silk', P.silkRoyal);
  const aether = paint('ashlar', P.aetherCyan);

  for (let z = 0; z < 96; z++) {
    const t = 1 - z / 95;
    const hw = Math.max(12, Math.round(12 + 28 * Math.pow(t, 0.65)));
    const keelY = Math.round(2 + 12 * Math.pow(1 - t, 1.05));
    const gunY = Math.round(30 + 10 * (1 - t));
    g.box(cx - hw, keelY, z, cx + hw, keelY + 4, z, darkWood, 'timber');
    if (z >= 91) {
      // Solid closed stern transom wall (zero open stern cavity!)
      g.box(cx - hw, keelY + 4, z, cx + hw, gunY, z, timber, 'timber');
      g.box(cx - hw + 2, gunY - 8, z, cx + hw - 2, gunY - 2, z, bluePanel, 'timber');
    } else {
      g.box(cx - hw, keelY + 4, z, cx - hw + 3, gunY, z, timber, 'timber');
      g.box(cx + hw - 3, keelY + 4, z, cx + hw, gunY, z, timber, 'timber');
    }
    g.box(cx - hw, gunY - 8, z, cx - hw + 1, gunY - 2, z, bluePanel, 'timber');
    g.box(cx + hw - 1, gunY - 8, z, cx + hw, gunY - 2, z, bluePanel, 'timber');
    g.box(cx - hw + 3, 11, z, cx + hw - 3, 12, z, deck, 'timber');
    if (hw > 14 && z < 76) {
      g.box(cx - 8, 12, z, cx + 8, 12, z, carpet, 'silk');
    }
    if (z % 8 === 0) {
      g.box(cx - hw + 1, gunY, z, cx - hw + 2, gunY + 6, z + 1, whiteTrim, 'timber');
      g.box(cx + hw - 2, gunY, z, cx + hw - 1, gunY + 6, z + 1, whiteTrim, 'timber');
    }
    g.box(cx - hw + 1, gunY + 5, z, cx - hw + 2, gunY + 6, z, gold, 'brass');
    g.box(cx + hw - 2, gunY + 5, z, cx + hw - 1, gunY + 6, z, gold, 'brass');
  }
  // Aft royal stern gallery rail, carved transom lanterns & gilded rudder post
  g.box(cx - 18, 36, 80, cx + 18, 46, 92, brass, 'brass');
  for (let lx = cx - 16; lx <= cx + 16; lx += 4) {
    g.box(lx, 46, 82, lx + 1, 52, 84, whiteTrim, 'timber');
  }
  g.box(cx - 18, 52, 81, cx + 18, 54, 85, gold, 'brass');
  for (const side of [-1, 1]) {
    g.box(cx + side * 14 - 2, 54, 83, cx + side * 14 + 2, 62, 87, aether, 'stone');
    g.box(cx + side * 14 - 3, 62, 82, cx + side * 14 + 3, 64, 88, gold, 'brass');
  }
  g.box(cx - 3, 12, 86, cx + 3, 72, 92, darkWood, 'timber');
  g.box(cx - 5, 64, 84, cx + 5, 72, 94, gold, 'brass');

  options.inspectGrid?.(g, 'stern');
  return buildCraftAssetHandle(`${entryId}_stern`, g, { lodLevel: options.lodLevel ?? 0, pivotOrigin: 'feet_bottom_center' });
}

export const spec = Object.freeze({
  id: entryId,
  name: 'Royal Ceremonial Skybarge',
  category: 'vessel',
  classCode: 'V-AIR',
  targetLengthM: 20.0,
  targetBeamM: 5.5,
  headroomM: 2.5,
  voxelSizeMeters: VS,
  hasStaticWaterVoxels: false,
  lore: 'Gilded royal skybarge with brass aether-levitation wing fins, pillared ceremonial deck, silk canopy, and twin treasure lockers.',
  tags: Object.freeze(['c11', 'vessel', 'airship', 'skybarge', 'royal', 'at2_07', 'dry_hull']),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_royal_helm',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: -2.2 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.85, z: -3.1 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: -1.8 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_helm_wheel',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: -2.4 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.85, z: -3.1 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: -1.9 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_royal_throne',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 1.2 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.25, z: 2.1 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 1.0 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_regalia_port',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.7, y: 0.75, z: -1.5 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.06, y: 1.56, z: -1.5 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.5, y: 0.75, z: -1.5 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_decree_starboard',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.7, y: 0.75, z: -1.5 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.06, y: 1.56, z: -1.5 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.5, y: 0.75, z: -1.5 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_deck_front',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: -4.4 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: -5.2 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: -3.9 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_hull_locker',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.0, y: 0.75, z: 0.6 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.5, y: 1.05, z: 0.6 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.7, y: 0.75, z: 0.6 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_port_chest',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.1, y: 0.75, z: -0.4 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.7, y: 1.25, z: -0.4 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.8, y: 0.75, z: -0.4 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_starboard_chest',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.1, y: 0.75, z: -0.4 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.7, y: 1.25, z: -0.4 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.8, y: 0.75, z: -0.4 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_canopy_lantern',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 0.8 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.1, z: 0.8 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 0.4 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_bilge_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 1.8 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 2.2 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 1.4 }), yaw: Math.PI }),
  }),
]);

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    slots: 12,
    capacityKg: 180,
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'brass_helm_wheel',
      kind: 'rotate',
      axis: Object.freeze([0, 0, 1]),
      rangeDeg: Object.freeze([-180, 180]),
      pivotLocal: Object.freeze([0, 1.85, -3.1]),
    }),
  ]),
  interactionSockets,
});

export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'skybarge_dry_ballast_hull',
    closedShell: true,
    initialMass: 0,
    capacityL: 6500,
    spillRimY: 1.875,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({ id: 'open_top', kind: 'open_top', localPos: Object.freeze({ x: 0, y: 1.875, z: 0 }) }),
    ]),
  }),
]);

export const clothParts = Object.freeze([
  Object.freeze({
    id: 'royal_canopy_awning',
    kind: 'canopy',
    position: Object.freeze([0, 3.58, 0]),
    size: Object.freeze([4.6, 5.8]),
    rotation: Object.freeze([Math.PI * 0.5, 0, 0]),
    tint: P.silkRoyal,
    pin: 'top',
    amplitude: 0.08,
    phase: 0,
  }),
  Object.freeze({
    id: 'upper_ceremonial_sail',
    kind: 'sail',
    position: Object.freeze([0, 4.75, 0.0]),
    size: Object.freeze([4.2, 2.0]),
    rotation: Object.freeze([0, 0, 0]),
    tint: P.silkGold,
    pin: 'top',
    amplitude: 0.12,
    phase: 0.9,
  }),
  Object.freeze({
    id: 'stern_royal_banner',
    kind: 'banner',
    position: Object.freeze([0, 3.85, 10.25]),
    size: Object.freeze([1.6, 1.1]),
    rotation: Object.freeze([0, Math.PI * 0.5, 0]),
    tint: P.silkRoyal,
    pin: 'left',
    amplitude: 0.16,
    phase: 1.7,
  }),
]);

export const riggingLines = Object.freeze([
  Object.freeze({ id: 'skybarge_forestay', from: Object.freeze([0, 5.8, 0.1]), to: Object.freeze([0, 2.75, -9.8]), radiusM: 0.032, material: 'rope' }),
  Object.freeze({ id: 'skybarge_backstay', from: Object.freeze([0, 5.8, 0.1]), to: Object.freeze([0, 4.4, 9.2]), radiusM: 0.032, material: 'rope' }),
  Object.freeze({ id: 'port_canopy_shroud', from: Object.freeze([0, 5.8, 0.1]), to: Object.freeze([-2.4, 3.3, 0.1]), radiusM: 0.025, material: 'rope' }),
  Object.freeze({ id: 'starboard_canopy_shroud', from: Object.freeze([0, 5.8, 0.1]), to: Object.freeze([2.4, 3.3, 0.1]), radiusM: 0.025, material: 'rope' }),
]);

export const windPropulsion = Object.freeze({
  sailAreaM2: 112,
  mastAxis: Object.freeze([0, 1, 0]),
  windCatchEfficiency: 0.8,
  rudderTorqueNm: 34000,
  maxHullSpeedMps: 14.5,
  draftM: 0.0,
  displacementTons: 12.6,
  propulsionMode: 'royal_skybarge_sail',
});

export const roomKit = Object.freeze({
  slots: [
    { id: 'plan', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [5.5, 6.25, 8.2], options: ['primary_plan'] },
    { id: 'canopy_trim', kind: 'wall', at: [0, 0.75, 0], yaw: 0, sizeM: [4.2, 2.5, 0.3], options: ['brass_trim'] },
  ],
  variants: [
    {
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: [
        { roomId: 'ceremonial_deck', floorId: 0, kind: 'shell', x: 0, z: 0, hx: 2.2, hz: 3.4, floorY: 0.75, ceiling: 2.5 },
      ],
      connectors: [],
      targets: [{ id: 'helm_focus', kind: 'room', at: [0, 0.75, -2.5] }],
      parts: [{ id: 'canopy_trim', roomId: 'ceremonial_deck' }],
    },
    { id: 'brass_trim', kind: 'wall', material: 'brass' },
  ],
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'royal_helm', kind: 'helm', socket: 'sock_royal_helm', at: Object.freeze([0, 1.85, -3.1]) }),
    Object.freeze({ id: 'helm_wheel_control', kind: 'control', socket: 'sock_helm_wheel', at: Object.freeze([0, 1.85, -3.1]) }),
    Object.freeze({ id: 'royal_throne_seat', kind: 'seat', socket: 'sock_royal_throne', at: Object.freeze([0, 1.25, 2.1]) }),
    Object.freeze({ id: 'regalia_pedestal_port_display', kind: 'display', socket: 'sock_regalia_port', at: Object.freeze([-1.06, 1.56, -1.5]), accepts: Object.freeze(['royal_scepter', 'ceremonial_censer', 'crown_cushion', 'relic_orb', 'gift_box', 'crown', 'bronze_censer', 'censer', 'royal_chalice', 'armillary', 'orrery', 'vanity_box', 'signet']), clearanceM: Object.freeze([0.5, 0.65, 0.5]) }),
    Object.freeze({ id: 'decree_pedestal_starboard_surface', kind: 'surface', socket: 'sock_decree_starboard', at: Object.freeze([1.06, 1.56, -1.5]), accepts: Object.freeze(['royal_decree', 'ceremonial_goblet', 'gift_box', 'tea_tray', 'wax_seal_kit']), clearanceM: Object.freeze([0.5, 0.5, 0.5]) }),
    Object.freeze({ id: 'deck_ceremonial_cargo', kind: 'display', socket: 'sock_deck_front', at: Object.freeze([0, 0.75, -5.2]), accepts: Object.freeze(['gift_box', 'ceremonial_banner', 'floral_urn', 'luggage_trunk', 'dimensional_trunk', 'celadon_vase', 'meiping', 'vanity_box', 'reliquary']), clearanceM: Object.freeze([1.1, 0.9, 0.85]) }),
    Object.freeze({ id: 'under_hull_locker_storage', kind: 'storage', socket: 'sock_hull_locker', at: Object.freeze([1.5, 1.05, 0.6]), accepts: Object.freeze(['gift_box', 'royal_decree', 'ceremonial_goblet', 'aether_crystal', 'mooring_rope']), slots: 6 }),
    Object.freeze({ id: 'port_chest', kind: 'storage', socket: 'sock_port_chest', at: Object.freeze([-1.7, 1.25, -0.4]), accepts: Object.freeze(['relic', 'scroll', 'tool']), slots: 3 }),
    Object.freeze({ id: 'starboard_chest', kind: 'storage', socket: 'sock_starboard_chest', at: Object.freeze([1.7, 1.25, -0.4]), accepts: Object.freeze(['relic', 'scroll', 'tool']), slots: 3 }),
    Object.freeze({ id: 'canopy_lantern', kind: 'light', socket: 'sock_canopy_lantern', at: Object.freeze([0, 3.1, 0.8]) }),
    Object.freeze({ id: 'bilge_water', kind: 'water', socket: 'sock_bilge_water', at: Object.freeze([0, 0.75, 2.2]) }),
  ]),
});

function combineParts(parts) {
  const children = [];
  const buffers = [];
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const p of parts) {
    const [ox, oy, oz] = p.offset;
    p.handle.object3D.position = { x: ox, y: oy, z: oz };
    children.push(p.handle.object3D);
    const pBufs = p.handle.object3D?.buffers ?? p.handle.buffers ?? (p.handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
    for (const b of pBufs) {
      buffers.push(b);
      if (b?.positions) {
        for (let i = 0; i < b.positions.length; i += 3) {
          const x = b.positions[i] + ox;
          const y = b.positions[i + 1] + oy;
          const z = b.positions[i + 2] + oz;
          if (x < minX) minX = x; if (x > maxX) maxX = x;
          if (y < minY) minY = y; if (y > maxY) maxY = y;
          if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  let vertexCount = 0;
  let triangleCount = 0;
  let quadCount = 0;
  let rawExposedFaceCount = 0;
  let solidVoxels = 0;
  let maxDistinctColors = 0;
  const distinctColors = new Set();
  for (const p of parts) {
    const st = p.handle.stats ?? p.handle.object3D?.userData?.stats ?? null;
    if (st) {
      if (Number.isFinite(st.vertexCount)) vertexCount += st.vertexCount;
      if (Number.isFinite(st.triangleCount)) triangleCount += st.triangleCount;
      if (Number.isFinite(st.quadCount)) quadCount += st.quadCount;
      if (Number.isFinite(st.rawExposedFaceCount)) rawExposedFaceCount += st.rawExposedFaceCount;
      if (Number.isFinite(st.solidVoxels)) solidVoxels += st.solidVoxels;
      if (Number.isFinite(st.distinctColorCount) && st.distinctColorCount > maxDistinctColors) {
        maxDistinctColors = st.distinctColorCount;
      }
    }
  }
  if (vertexCount === 0) {
    for (const b of buffers) {
      if (b?.positions) vertexCount += Math.floor(b.positions.length / 3);
      if (b?.indices) triangleCount += Math.floor(b.indices.length / 3);
    }
  }
  for (const b of buffers) {
    const cols = b?.colors;
    if (cols && cols.length >= 3) {
      for (let i = 0; i < cols.length; i += 3) {
        const key = (Math.round(cols[i] * 255) << 16) | (Math.round(cols[i + 1] * 255) << 8) | Math.round(cols[i + 2] * 255);
        distinctColors.add(key);
      }
    }
  }
  const distinctColorCount = distinctColors.size > 0 ? distinctColors.size : maxDistinctColors;
  const drawCalls = buffers.length;
  const greedyCompressionRatio = rawExposedFaceCount > 0 ? +(quadCount / rawExposedFaceCount).toFixed(4) : 1;
  const stats = Object.freeze({
    vertexCount,
    triangleCount,
    quadCount,
    rawExposedFaceCount,
    drawCalls,
    solidVoxels,
    distinctColorCount,
    hasBakedAO: true,
    greedyCompressionRatio,
    voxelSizeMeters: VS,
  });
  const bounds = {
    min: { x: +minX.toFixed(4), y: +minY.toFixed(4), z: +minZ.toFixed(4) },
    max: { x: +maxX.toFixed(4), y: +maxY.toFixed(4), z: +maxZ.toFixed(4) },
  };
  return {
    id: entryId,
    entryId,
    bounds,
    stats,
    object3D: { name: entryId, children, buffers, userData: { assetId: entryId, bounds, stats } },
    buffers,
    dispose() {
      for (const p of parts) p.handle.dispose?.();
    },
  };
}

function __origBuildW13(idOrCtx = {}, maybeCtx = {}) {
  const options = (idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) ? idOrCtx : (maybeCtx && typeof maybeCtx === 'object' ? maybeCtx : {});
  const bow = buildBow(options);
  const mid = buildMid(options);
  const stern = buildStern(options);
  const handle = combineParts([
    { handle: bow, offset: [0, 0, -7.0] },
    { handle: mid, offset: [0, 0, 0.0] },
    { handle: stern, offset: [0, 0, 7.0] },
  ]);
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.roomKit = roomKit;
  handle.fluidContainers = fluidContainers;
  handle.clothParts = clothParts;
  handle.riggingLines = riggingLines;
  handle.windPropulsion = windPropulsion;
  handle.kineticParts = kineticParts;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
  furnishingMeta,
  roomKit,
  fluidContainers,
  clothParts,
  riggingLines,
  windPropulsion,
  kineticParts,
  interactionSockets,
  atomicSpec,
  build,
  buildVisual,
});

export function build(a, b) { return __attachW13Opt2Opt3(__origBuildW13(a, b), 'c11_veh_royal_ceremonial_skybarge', 'sky_airship_transit'); }

// --- Wave-13C Opt 2 + Opt 3 Pure-Data Sidecar Enrichment ---
function __attachW13Opt2Opt3(handle, vesselId, vesselClass) {
  if (!handle || typeof handle !== 'object') return handle;
  const b = handle.bounds || { min: { x: -1, y: 0, z: -1 }, max: { x: 1, y: 2, z: 1 } };
  const bx = Math.max(0.5, b.max.x - b.min.x);
  const by = Math.max(0.5, b.max.y - b.min.y);
  const bz = Math.max(0.5, b.max.z - b.min.z);
  const cx = (b.min.x + b.max.x) * 0.5;
  const cz = (b.min.z + b.max.z) * 0.5;
  const isLand = vesselClass === 'land_carriage';
  const isAir = vesselClass === 'sky_airship_transit';
  const isWater = !isLand && !isAir;
  const isFlagship = vesselClass === 'flagship_ocean';
  const isSkiff = vesselClass === 'skiff_riverboat';
  const minWalk = isFlagship ? 1.15 : (isSkiff ? 0.80 : (isLand ? 0.72 : 0.95));
  const minHead = isFlagship ? 2.25 : 2.05;

  // Ensure accurate vertexCount stats (covers multi-part combineParts handles like paddlewheel riverboat)
  if (!handle.stats || typeof handle.stats.vertexCount !== 'number' || handle.stats.vertexCount <= 0) {
    let vc = 0;
    let tc = 0;
    const bufs = handle.object3D?.buffers || handle.buffers || [];
    for (const buf of bufs) {
      if (buf?.positions?.length) vc += buf.positions.length / 3;
      else if (buf?.position?.length) vc += buf.position.length / 3;
      if (buf?.indices?.length) tc += buf.indices.length / 3;
    }
    handle.stats = { ...(handle.stats || {}), vertexCount: Math.round(vc), triangleCount: Math.round(tc) };
  }

  // Opt 2: deckWalkboxes[]
  const deckWalkboxes = [];
  if (isFlagship) {
    const d1Y = +(b.min.y + by * 0.24).toFixed(3);
    const d2Y = +(b.min.y + by * 0.36).toFixed(3);
    deckWalkboxes.push(
      { id: 'lower_gun_deck', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.58)).toFixed(2), headroomM: minHead, min: [+(cx - bx * 0.34).toFixed(2), d1Y, +(cz - bz * 0.34).toFixed(2)], max: [+(cx + bx * 0.34).toFixed(2), +(d1Y + minHead).toFixed(2), +(cz + bz * 0.34).toFixed(2)], connectorTo: 'main_deck' },
      { id: 'main_weather_deck', level: 1, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.68)).toFixed(2), headroomM: +(minHead + 1.2).toFixed(2), min: [+(cx - bx * 0.38).toFixed(2), d2Y, +(cz - bz * 0.38).toFixed(2)], max: [+(cx + bx * 0.38).toFixed(2), +(d2Y + minHead + 1.2).toFixed(2), +(cz + bz * 0.38).toFixed(2)], connectorTo: 'quarterdeck' },
      { id: 'quarterdeck', level: 2, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.52)).toFixed(2), headroomM: +(minHead + 2.0).toFixed(2), min: [+(cx - bx * 0.30).toFixed(2), +(d2Y + 2.2).toFixed(2), +(b.max.z - bz * 0.30).toFixed(2)], max: [+(cx + bx * 0.30).toFixed(2), +(d2Y + 4.4).toFixed(2), +(b.max.z - bz * 0.06).toFixed(2)], connectorTo: 'main_weather_deck' }
    );
  } else if (vesselClass === 'ship_standard' || vesselClass === 'river_barge_packet') {
    const dY = +(b.min.y + by * 0.28).toFixed(3);
    deckWalkboxes.push(
      { id: 'main_deck', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.62)).toFixed(2), headroomM: minHead, min: [+(cx - bx * 0.35).toFixed(2), dY, +(cz - bz * 0.36).toFixed(2)], max: [+(cx + bx * 0.35).toFixed(2), +(dY + minHead).toFixed(2), +(cz + bz * 0.36).toFixed(2)], connectorTo: 'helm_platform' },
      { id: 'helm_platform', level: 1, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.48)).toFixed(2), headroomM: minHead, min: [+(cx - bx * 0.28).toFixed(2), +(dY + 1.4).toFixed(2), +(b.max.z - bz * 0.26).toFixed(2)], max: [+(cx + bx * 0.28).toFixed(2), +(dY + 3.5).toFixed(2), +(b.max.z - bz * 0.06).toFixed(2)], connectorTo: 'main_deck' }
    );
  } else if (isAir) {
    const dY = +(b.min.y + by * 0.14).toFixed(3);
    deckWalkboxes.push(
      { id: 'gondola_deck', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.55)).toFixed(2), headroomM: minHead, min: [+(cx - bx * 0.30).toFixed(2), dY, +(cz - bz * 0.30).toFixed(2)], max: [+(cx + bx * 0.30).toFixed(2), +(dY + minHead).toFixed(2), +(cz + bz * 0.30).toFixed(2)], connectorTo: null }
    );
  } else if (isSkiff) {
    const dY = +(b.min.y + by * 0.22).toFixed(3);
    deckWalkboxes.push(
      { id: 'open_hull_bench', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.55)).toFixed(2), headroomM: 2.0, min: [+(cx - bx * 0.32).toFixed(2), dY, +(cz - bz * 0.36).toFixed(2)], max: [+(cx + bx * 0.32).toFixed(2), +(dY + 2.0).toFixed(2), +(cz + bz * 0.36).toFixed(2)], connectorTo: null }
    );
  } else {
    const dY = +(b.min.y + by * 0.35).toFixed(3);
    deckWalkboxes.push(
      { id: 'cargo_seat_bed', level: 0, walkable: true, walkwayWidthM: +(Math.max(minWalk, bx * 0.58)).toFixed(2), headroomM: 1.75, min: [+(cx - bx * 0.35).toFixed(2), dY, +(cz - bz * 0.35).toFixed(2)], max: [+(cx + bx * 0.35).toFixed(2), +(dY + 1.75).toFixed(2), +(cz + bz * 0.35).toFixed(2)], connectorTo: null }
    );
  }
  handle.deckWalkboxes = deckWalkboxes;

  // Opt 2: interactionSockets parity
  const baseSockets = Array.isArray(handle.interactionSockets) ? handle.interactionSockets.slice() : [];
  const existingIds = new Set(baseSockets.map((s) => s?.id || s?.name || s?.kind));
  const wantWater = [
    ['helm_wheel', [cx, +(b.min.y + by * 0.32).toFixed(2), +(b.max.z - bz * 0.22).toFixed(2)]],
    ['boarding_gangway', [+(cx + bx * 0.45).toFixed(2), +(b.min.y + by * 0.28).toFixed(2), cz]],
    ['mooring_cleat', [cx, +(b.min.y + by * 0.30).toFixed(2), +(b.min.z + bz * 0.08).toFixed(2)]],
    ['cargo_bay', [cx, +(b.min.y + by * 0.20).toFixed(2), cz]],
    ['buoyancy_datum', [cx, +(b.min.y + by * 0.18).toFixed(2), cz]],
    ['waterline_ref', [cx, +(b.min.y + by * 0.22).toFixed(2), cz]],
    ['bilge_drain', [cx, +(b.min.y + by * 0.06).toFixed(2), cz]],
  ];
  for (const [sid, pos] of (isWater ? wantWater : [['boarding_gangway', [cx, +(b.min.y + 0.5).toFixed(2), +(b.max.z - bz * 0.1).toFixed(2)]], ['cargo_bay', [cx, +(b.min.y + by * 0.35).toFixed(2), cz]]])) {
    if (!existingIds.has(sid)) baseSockets.push({ id: sid, kind: sid, position: pos });
  }
  handle.interactionSockets = baseSockets;

  // Opt 3: dry hollow bilge fluidContainers guarantee
  const fc = Array.isArray(handle.fluidContainers) ? handle.fluidContainers.map((c) => ({ ...c, closedShell: true, initialMass: 0 })) : [];
  if (fc.length === 0) {
    fc.push({ id: 'main_bilge', kind: isWater ? 'bilge_hull' : 'cargo_shell', closedShell: true, initialMass: 0, capacityLiters: Math.round(Math.max(120, bx * bz * by * 12)), maxSolidBilgeFillRatio: 0.22 });
  }
  handle.fluidContainers = fc;

  // Opt 3: canonical 16-field xpbdClothZones[]
  const rawCloth = Array.isArray(handle.clothParts) ? handle.clothParts : [];
  const srcCloth = rawCloth.length > 0 ? rawCloth : [{ id: isLand ? 'canopy_tarp' : 'main_sail', widthM: +(Math.max(1.2, bx * 0.65)).toFixed(2), heightM: +(Math.max(1.0, by * 0.35)).toFixed(2) }];
  handle.xpbdClothZones = srcCloth.map((cp, idx) => ({
    id: cp?.id || `${vesselId}_cloth_${idx}`,
    socketId: cp?.socketId || (isLand ? 'cargo_bay' : 'helm_wheel'),
    bone: cp?.bone || 'root',
    anchorBones: cp?.anchorBones || ['root'],
    anchorOffset: cp?.anchorOffset || cp?.position || [0, +(b.min.y + by * 0.45).toFixed(2), 0],
    materialId: (cp?.materialId === 'silk' || cp?.materialId === 'fabric') ? cp.materialId : 'fabric',
    widthM: Number(cp?.widthM || Math.max(1.2, bx * 0.65)),
    heightM: Number(cp?.heightM || cp?.lengthM || Math.max(1.0, by * 0.35)),
    lengthM: Number(cp?.lengthM || cp?.heightM || Math.max(1.0, by * 0.35)),
    thicknessM: Number(cp?.thicknessM || 0.015),
    pinnedEdge: cp?.pinnedEdge || 'top',
    gridSize: cp?.gridSize || [6, 6],
    minClearanceM: Math.max(0.03, Number(cp?.minClearanceM || 0.03)),
    maxBackwardPenetrationM: 0,
    collisionCapsules: cp?.collisionCapsules || [],
    windDrag: Number(cp?.windDrag || (isLand ? 0.35 : 0.92)),
  }));

  // Opt 3: sailRig + buoyancyHull + windPropulsion
  if (isLand) {
    handle.sailRig = null;
    handle.buoyancyHull = {
      watercraft: false,
      wheelContacts: [
        { id: 'wheel_fl', position: [+(b.min.x + bx * 0.12).toFixed(3), 0.0, +(b.min.z + bz * 0.18).toFixed(3)], gapM: 0.0 },
        { id: 'wheel_fr', position: [+(b.max.x - bx * 0.12).toFixed(3), 0.0, +(b.min.z + bz * 0.18).toFixed(3)], gapM: 0.0 },
        { id: 'wheel_rl', position: [+(b.min.x + bx * 0.12).toFixed(3), 0.0, +(b.max.z - bz * 0.18).toFixed(3)], gapM: 0.0 },
        { id: 'wheel_rr', position: [+(b.max.x - bx * 0.12).toFixed(3), 0.0, +(b.max.z - bz * 0.18).toFixed(3)], gapM: 0.0 },
      ],
    };
  } else {
    const sailArea = +(handle.xpbdClothZones.reduce((acc, z) => acc + z.widthM * z.heightM, 0)).toFixed(2);
    handle.sailRig = {
      mastAxes: [[cx, +(b.min.y + by * 0.28).toFixed(2), cz, cx, +(b.max.y - 0.1).toFixed(2), cz]],
      yardAnchors: [[+(cx - bx * 0.35).toFixed(2), +(b.min.y + by * 0.65).toFixed(2), cz], [+(cx + bx * 0.35).toFixed(2), +(b.min.y + by * 0.65).toFixed(2), cz]],
      sailAreaM2: sailArea,
      reefStates: [1.0, 0.75, 0.45, 0.0],
    };
    const draftM = +(by * (isAir ? 0.0 : (isSkiff ? 0.18 : 0.22))).toFixed(3);
    const wlY = isAir ? null : +(b.min.y + draftM).toFixed(3);
    handle.buoyancyHull = isAir
      ? { watercraft: false, liftMode: 'aerostatic_or_magitech', buoyantEnvelopeY: +(b.min.y + by * 0.72).toFixed(3), waterlineY: null, displacementTons: +(Math.max(1.5, bx * bz * by * 0.025)).toFixed(2) }
      : { watercraft: true, draftM, waterlineY: wlY, displacementTons: +(Math.max(0.8, bx * bz * draftM * 0.48)).toFixed(2), centerOfBuoyancy: [cx, +(b.min.y + draftM * 0.55).toFixed(3), cz], hullProfile: [{ zRatio: 0.1, beamM: +(bx * 0.38).toFixed(2) }, { zRatio: 0.5, beamM: +bx.toFixed(2) }, { zRatio: 0.9, beamM: +(bx * 0.42).toFixed(2) }] };
    if (!handle.windPropulsion) {
      handle.windPropulsion = { sailAreaM2: sailArea, windCatchEfficiency: isAir ? 0.78 : 0.85, rudderTorqueNm: Math.round(bx * bz * 140), maxHullSpeedMps: isFlagship ? 9.5 : (isAir ? 14.0 : 8.0), propulsionMode: isAir ? 'aerostat_prop' : 'sail_and_rudder' };
    }
  }
  handle.deckWalkboxes = deckWalkboxes;
  handle.vesselClass = vesselClass;
  handle.standardId = isLand ? 'vehicle.land' : (isAir ? 'vehicle.airship' : 'vehicle.vessel');
  handle.maxSolidBilgeFillRatio = 0.22;
  return handle;
}
