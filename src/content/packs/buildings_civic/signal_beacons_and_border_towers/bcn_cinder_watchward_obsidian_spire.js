/**
 * @file src/content/packs/buildings_civic/signal_beacons_and_border_towers/bcn_cinder_watchward_obsidian_spire.js
 * Cinder Watch-Ward Obsidian Beacon (`cinder_charred_thicket`, `cinder_abyss_cult`).
 *
 * Sculpted at VS = 0.05m (5.80m W x 9.20m H x 5.80m D -> 116 x 184 x 116 vox):
 * - Jagged hexagonal columnar volcanic basalt caldera plinth with scorched iron bollards
 *   (STRICTLY dry solid masonry, ZERO static `magma`, `oil`, or `water` fluids!)
 * - Open arched jagged-iron sentry bay (1.30m clear width x 2.10m height) leading into a
 *   hollow obsidian chamber with interior timber bench and glowing crimson-amber sconce
 * - Four soaring stepped obsidian flying buttresses flaring diagonally from the base and
 *   bound to the iron-banded basalt shaft with riveted forged-iron & bronze compression rings,
 *   vertical glowing ward-rune slits (`emissive_rune`), and tattered ash-crimson alert banners
 * - Spiked corbeled watch-platform deck (`SurfaceSpan`) supporting 4 curving iron-and-obsidian
 *   ward claws, 2 concentric riveted iron suspension rings, and a towering faceted
 *   crimson-amber ward crystal obelisk (`emissive_rune`) anchored solidly bottom-and-sides
 *   and crowned by obsidian lightning horns peaking cleanly at 9.20m exact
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
  drawBeam6,
  drawHangingBanner,
  drawLine6,
  drawWallSconce,
  fillBox,
  fillCylinder,
  fillHexPrism,
  fillOctPrism,
  finishBeaconHandle,
  hash2,
  hash3,
  makeToneNoise,
  pinFootprintBounds,
  tintHeight,
} from './beacon_helpers.js';

export const entryId = 'bcn_cinder_watchward_obsidian_spire';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'cinder_charred_thicket';
export const CANONICAL_SUB_BIOME_ID = 'cinder_charred_thicket';
export const ATLAS_BELT_ID = 'copper_uplands';
export const POLITY_ID = 'cinder_abyss_cult';
export const DOOR_CLEAR_WIDTH_M = 1.3; // 26 vox unobstructed sentry bay (X = 47..72)
export const DOOR_CLEAR_HEIGHT_M = 2.1; // 42 vox unobstructed height (Y = 12..53)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'tile',
  'timber',
  'endgrain',
  'iron',
  'forged_metal',
  'brass',
  'glass',
  'fabric',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

export const ALERT_ESCALATION = Object.freeze({
  channel: 'obsidian_ward_crystal_resonance',
  states: Object.freeze({
    quiet_watch: 'Low crimson heartbeat inside smoked-amber glass lattice',
    caution: 'Steady amber ward-slit glow and vibrating iron rings',
    high_alert: 'Bright orange-crimson crystal flare signaling ashfall threat',
    crisis_signal: 'Full abyssal storm pulse echoing down basalt buttresses',
  }),
});

function buildGrid() {
  // Exact even..odd occupied bounds: X = 2..117 (116 = 5.80m), Y = 0..183 (184 = 9.20m), Z = 2..117 (116 = 5.80m)
  const g = new VoxelCraftGrid(120, 188, 120, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 2;
  const xMax = 117;
  const zMin = 2;
  const zMax = 117;
  const cx = 60;
  const cz = 60;
  const tcz = 56;

  // Volcanic basalt, glossy blue-violet obsidian, hammered iron, charred oak & crimson-amber ward crystal!
  const basaltStone = (x, y, z) => tintHeight(
    dressedBlockColor(x, y, z, {
      baseHex: 0x3b3d44,
      plane: 'xy',
      courseH: 6,
      blockW: 10,
      mortarHex: 0x202227,
      variation: 0.11,
      seed: 8101,
    }),
    y, 0, 32, 0.78, 1.12
  );
  const obsidianAshlar = (x, y, z) => {
    const h = hash3(x >> 2, y >> 2, z >> 2, 8111);
    const base = lerpColorHex(0x23222e, 0x454059, h * 0.72 + 0.14);
    const sheen = (Math.floor(y / 6) % 2 === 0) ? 1.07 : 0.92;
    return shadeColorHex(base, sheen);
  };
  const basaltDeck = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x36363e,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x1d1e24,
    variation: 0.09,
    seed: 8117,
  });
  const shardTile = paint('tile', 0x2d2938, { plane: 'xy', courseH: 5, blockW: 6, variance: 0.09 });
  const charredOak = paint('timber', 0x3c2e28, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.08 });
  const charredEnd = paint('endgrain', 0x5c463a, { variance: 0.08 });
  const ironFn = paint('metal', 0x30343c, { variance: 0.08 });
  const forgedIron = (x, y, z) => lerpColorHex(0x1f2228, 0x4c525e, hash2(x >> 1, y >> 1, 8123));
  const copperBronze = (x, y, z) => lerpColorHex(0x8c5528, 0xc98a42, (Math.sin((x + y + z) * 0.25) * 0.5 + 0.5) * 0.65 + 0.22);
  const smokedGlass = (x, y, z) => lerpColorHex(0x523a35, 0x875f4d, hash2(x >> 1, y >> 1, 8147));
  const ashCrimson = (x, y, z) => shadeColorHex(0xb8242a, hash3(x >> 2, y >> 2, z >> 2, 8161) > 0.5 ? 1.12 : 0.90);
  const sootStripe = makeToneNoise(0xd4963a, 0xebb65e, 8167, 1);
  // Incandescent crimson-amber ward crystal gradient (ZERO static magma fluid!)
  const wardCrystal = (x, y, z) => {
    const t = Math.max(0, Math.min(1, (y - 130) / 46));
    const pulse = Math.sin(y * 0.45 + Math.atan2(z - tcz, x - cx) * 3) * 0.5 + 0.5;
    const lowCol = lerpColorHex(0xa81616, 0xff4818, pulse * 0.72 + 0.2);
    const hiCol = lerpColorHex(0xff7818, 0xffe46e, pulse * 0.65 + 0.25);
    return lerpColorHex(lowCol, hiCol, t * 0.72);
  };
  const runeGlow = (x, y, z) => lerpColorHex(0xc82418, 0xffa634, hash3(x >> 1, y >> 1, z >> 1, 8171));

  // 1) Jagged Columnar Basalt Caldera Plinth (Y = 0..13, ZERO static magma!)
  fillHexPrism(g, cx, tcz, 0, 5, 48, basaltStone, 'stone');
  fillHexPrism(g, cx, tcz, 6, 11, 42, basaltStone, 'stone');
  fillHexPrism(g, cx, tcz, 10, 11, 39, basaltDeck, 'ashlar');
  // Erupting clustered hexagonal basalt columns forming menacing natural crags around base (bridging anchor bounds cleanly!)
  for (const [bx, bz, rad, h] of [
    [22, 22, 8.5, 22], [36, 16, 7.5, 16], [84, 16, 7.5, 18], [98, 24, 8.5, 24],
    [16, 54, 7.5, 20], [104, 52, 7.5, 19], [20, 82, 7.5, 17], [100, 82, 7.5, 18],
    [32, 92, 6.5, 14], [88, 92, 6.5, 15], [14, 38, 6.5, 14], [106, 38, 6.5, 15],
    [8, 60, 6.0, 10], [111, 60, 6.0, 11], [60, 9, 7.0, 10],
  ]) {
    fillHexPrism(g, bx, bz, 0, h, rad, basaltStone, 'stone');
    fillHexPrism(g, bx, bz, h, h + 1, Math.max(3.5, rad - 1.5), obsidianAshlar, 'ashlar');
    // Subtle angular bronze spike collar on tallest flank basalt columns
    if (h >= 20) {
      fillHexPrism(g, bx, bz, h - 5, h - 4, rad + 0.6, copperBronze, 'brass', rad - 1.2);
    }
  }
  // Pin exact even..odd bounds (X=2..117, Z=2..117)
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, basaltStone, 'stone');

  // Stepped Basalt Approach Stairway rising cleanly up to Sentry Bay Sill (Y = 0..11, Z = 86..117)
  const stairFlights = [
    { z0: 109, z1: 117, yTop: 2 },
    { z0: 101, z1: 109, yTop: 5 },
    { z0: 93, z1: 101, yTop: 8 },
    { z0: 82, z1: 93, yTop: 11 },
  ];
  for (const fl of stairFlights) {
    fillBox(g, cx - 17, 0, fl.z0, cx + 16, fl.yTop - 1, fl.z1, basaltStone, 'stone');
    fillBox(g, cx - 17, fl.yTop, fl.z0, cx + 16, fl.yTop, fl.z1, basaltDeck, 'ashlar');
  }
  // Heavy iron chain-anchor bollards flanking stair approach
  for (const bx of [39, 80]) {
    fillBox(g, bx - 2, 0, 96, bx + 2, 16, 100, forgedIron, 'forged_metal');
    fillBox(g, bx - 3, 12, 95, bx + 3, 13, 101, copperBronze, 'brass');
    fillBox(g, bx - 1, 17, 97, bx + 1, 20, 99, runeGlow, 'emissive_rune');
  }

  // 2) Iron-Banded Volcanic Basalt & Obsidian Spire Shaft (Y = 12..118)
  for (let y = 12; y <= 118; y += 1) {
    const t = (y - 12) / 106;
    const batter = y < 30 ? Math.pow((30 - y) / 18, 1.3) * 5.0 : 0;
    const outerR = 28.0 - t * 7.5 + batter;
    const innerR = y < 58 ? outerR - 7.0 : outerR - 5.5;
    fillOctPrism(g, cx, tcz, y, y, outerR, y % 9 < 4 ? basaltStone : obsidianAshlar, y % 9 < 4 ? 'stone' : 'ashlar', innerR);

    // Heavy riveted forged-iron & bronze compression bands cinching the spire
    if (y === 30 || y === 54 || y === 76 || y === 98 || y === 112) {
      fillOctPrism(g, cx, tcz, y, y + 2, outerR + 1.4, forgedIron, 'forged_metal', outerR - 0.8);
      fillOctPrism(g, cx, tcz, y + 1, y + 1, outerR + 1.8, copperBronze, 'brass', outerR + 0.2);
    }
  }
  // Vertical glowing crimson-amber ward-rune conduits recessed into shaft flanks
  for (const [axis, pos, dir] of [['z', 30, -1], ['x', 83, 1], ['x', 37, -1]]) {
    for (let y = 26; y <= 104; y += 1) {
      if (axis === 'z') {
        g.clear(cx - 1, y, pos + dir * 2);
        g.clear(cx, y, pos + dir * 2);
        g.clear(cx + 1, y, pos + dir * 2);
        fillBox(g, cx - 1, y, pos, cx + 1, y, pos, runeGlow, 'emissive_rune');
        if (y % 6 === 0) fillBox(g, cx - 2, y, pos + dir, cx + 2, y, pos + dir, smokedGlass, 'glass');
      } else {
        g.clear(pos + dir * 2, y, tcz - 1);
        g.clear(pos + dir * 2, y, tcz);
        g.clear(pos + dir * 2, y, tcz + 1);
        fillBox(g, pos, y, tcz - 1, pos, y, tcz + 1, runeGlow, 'emissive_rune');
        if (y % 6 === 0) fillBox(g, pos + dir, y, tcz - 2, pos + dir, y, tcz + 2, smokedGlass, 'glass');
      }
    }
  }
  // 4 Soaring Jagged Stepped Obsidian Flying Buttresses!
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    for (let y = 10; y <= 116; y += 1) {
      const t = (y - 10) / 106;
      const reach = 38 - t * 17;
      const bx = Math.round(cx + sx * reach * 0.72);
      const bz = Math.round(tcz + sz * reach * 0.72);
      const half = y < 40 ? 6 : y < 78 ? 5 : 4;
      fillBox(g, bx - half, y, bz - half, bx + half, y, bz + half, obsidianAshlar, 'ashlar');
      // Jagged dorsal iron-rimmed shard fin spiking outward at buttress step-backs
      if (y === 40 || y === 78) {
        const fx = bx + sx * (half + 2);
        const fz = bz + sz * (half + 2);
        drawBeam6(g, bx, y - 4, bz, fx, y + 12, fz, shardTile, 'tile', 2, 2, 2);
        fillBox(g, fx - 1, y + 10, fz - 1, fx + 1, y + 14, fz + 1, forgedIron, 'forged_metal');
      }
    }
  }
  // Hollow sentry interior floor, solid ceiling slab, charred oak guard bench & hanging storm crystal lamp
  fillOctPrism(g, cx, tcz, 8, 11, 27.0, basaltDeck, 'ashlar');
  fillOctPrism(g, cx, tcz, 55, 57, 23.5, basaltDeck, 'ashlar');
  fillBox(g, cx - 10, 12, tcz - 10, cx + 10, 16, tcz - 6, charredOak, 'timber');
  fillBox(g, cx - 10, 12, tcz - 10, cx - 8, 16, tcz - 6, charredEnd, 'endgrain');
  fillBox(g, cx - 1, 47, tcz + 2, cx + 1, 55, tcz + 4, ironFn, 'iron');
  fillBox(g, cx - 2, 41, tcz + 1, cx + 2, 46, tcz + 5, runeGlow, 'emissive_rune');

  // 3) Open Arched Jagged Sentry Bay (+Z, exact 26 vox = 1.30m clear width X=47..72, Y=12..53)
  fillBox(g, cx - 18, 12, 76, cx - 14, 52, 87, obsidianAshlar, 'ashlar');
  fillBox(g, cx + 13, 12, 76, cx + 17, 52, 87, obsidianAshlar, 'ashlar');
  fillBox(g, cx - 20, 54, 76, cx + 19, 60, 88, obsidianAshlar, 'ashlar');
  // Jagged iron spike-crown teeth arching strictly above portal Y=54..66
  for (let dx = -16; dx <= 16; dx += 8) {
    fillBox(g, cx + dx - 1, 61, 84, cx + dx + 1, 66 + (dx === 0 ? 4 : 0), 87, forgedIron, 'forged_metal');
  }
  // Clear unobstructed sentry portal cavity (X=47..72, Y=12..53, Z=64..117)
  g.clearBox(47, 12, 64, 72, 53, 117);
  // Glowing iron-bracket storm sconces flanking entry bay
  drawWallSconce(g, 42, 26, 87, 'z', 1, ironFn, copperBronze, runeGlow);
  drawWallSconce(g, 76, 26, 87, 'z', 1, ironFn, copperBronze, runeGlow);

  // Tattered ash-crimson alert banners on forged-iron brackets
  drawHangingBanner(g, cx, 98, 80, 'z', 1, 5, 24, ashCrimson, sootStripe, copperBronze, 'fabric', 'brass');
  drawHangingBanner(g, cx, 98, 32, 'z', -1, 5, 24, ashCrimson, sootStripe, copperBronze, 'fabric', 'brass');
  drawHangingBanner(g, tcz, 90, 84, 'x', 1, 4, 22, ashCrimson, sootStripe, copperBronze, 'fabric', 'brass');
  drawHangingBanner(g, tcz, 90, 36, 'x', -1, 4, 22, ashCrimson, sootStripe, copperBronze, 'fabric', 'brass');

  // 4) Corbeled Spiked Obsidian Watch-Platform Deck (Y = 114..124, walkable SurfaceSpan!)
  for (let y = 114; y <= 119; y += 1) {
    const flare = (y - 113) * 2.6;
    fillOctPrism(g, cx, tcz, y, y, 20.5 + flare, obsidianAshlar, 'ashlar', 13.5);
  }
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const rx = cx + Math.cos(a) * 29;
    const rz = tcz + Math.sin(a) * 29;
    fillBox(g, rx - 2, 111, rz - 2, rx + 2, 121, rz + 2, forgedIron, 'forged_metal');
  }
  fillOctPrism(g, cx, tcz, 120, 122, 36.5, basaltDeck, 'ashlar');
  fillOctPrism(g, cx, tcz, 122, 123, 37.2, forgedIron, 'forged_metal', 33.5);

  // Low obsidian battlement tooth spikes encircling watch platform
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const mx = Math.round(cx + Math.cos(a) * 34.5);
    const mz = Math.round(tcz + Math.sin(a) * 34.5);
    fillBox(g, mx - 3, 123, mz - 3, mx + 3, 128, mz + 3, obsidianAshlar, 'ashlar');
    fillBox(g, mx - 2, 129, mz - 2, mx + 2, 132, mz + 2, forgedIron, 'forged_metal');
  }

  // 5) Towering Crimson-Amber Ward Crystal Obelisk & Iron Suspension Rings Cage! (Y = 123..183)
  // Raised octagonal rune altar pedestal firmly anchoring the crystal base
  fillOctPrism(g, cx, tcz, 123, 128, 17.0, basaltStone, 'stone');
  fillOctPrism(g, cx, tcz, 129, 131, 14.5, copperBronze, 'brass');
  fillOctPrism(g, cx, tcz, 130, 132, 11.5, forgedIron, 'forged_metal');

  // Massive Faceted Crimson-Amber Ward Crystal Obelisk (6-connected from Y=130..177!)
  for (let y = 130; y <= 177; y += 1) {
    let r = 4.0;
    if (y < 148) {
      r = 4.5 + ((y - 130) / 18) * 5.8;
    } else if (y <= 171) {
      r = 10.3 - ((y - 148) / 23) * 6.5;
    } else {
      r = Math.max(1.5, 3.8 * (1 - (y - 171) / 7.5));
    }
    fillHexPrism(g, cx, tcz, y, y, r, wardCrystal, 'emissive_rune');
  }
  // Translucent smoked-amber containment glass ribs wrapping lower crystal facets
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    const gx = Math.round(cx + Math.cos(a) * 11.2);
    const gz = Math.round(tcz + Math.sin(a) * 11.2);
    drawBeam6(g, gx, 131, gz, cx + Math.cos(a) * 7.5, 162, tcz + Math.sin(a) * 7.5, smokedGlass, 'glass', 1, 1, 1);
  }

  // 2 Giant Concentric Riveted Iron Suspension Rings framing the crystal
  for (const [ry, outerR, innerR, bandH, ringMat, ringFn] of [
    [141, 27.5, 24.0, 2, 'forged_metal', forgedIron],
    [159, 25.0, 21.8, 2, 'forged_metal', forgedIron],
  ]) {
    fillCylinder(g, cx, tcz, ry, ry + bandH, outerR, ringFn, ringMat, innerR);
    // Bronze rune-clamp nodes riveted onto cardinal suspension ring points
    for (let i = 0; i < 4; i += 1) {
      const a = (i / 4) * Math.PI * 2;
      const nx = Math.round(cx + Math.cos(a) * (outerR - 1.2));
      const nz = Math.round(tcz + Math.sin(a) * (outerR - 1.2));
      fillBox(g, nx - 2, ry - 1, nz - 2, nx + 2, ry + bandH + 1, nz + 2, copperBronze, 'brass');
      // Heavy 6-connected radial tie-rod anchoring suspension ring straight to crystal core!
      drawLine6(g, nx, ry + 1, nz, cx + Math.cos(a) * 7.5, ry + 1, tcz + Math.sin(a) * 7.5, ironFn, 'iron', 1.0);
    }
  }

  // 4 Soaring Curved Iron-and-Obsidian Ward Claws enclosing crystal & converging to peak!
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const p0 = [cx + sx * 19, 122, tcz + sz * 19];
    const p1 = [cx + sx * 22, 141, tcz + sz * 22];
    const p2 = [cx + sx * 19, 160, tcz + sz * 19];
    const p3 = [cx + sx * 10, 173, tcz + sz * 10];
    const p4 = [cx + sx * 2, 180, tcz + sz * 2];
    drawBeam6(g, p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], obsidianAshlar, 'ashlar', 2, 2, 2);
    drawBeam6(g, p1[0], p1[1], p1[2], p2[0], p2[1], p2[2], forgedIron, 'forged_metal', 2, 2, 2);
    drawBeam6(g, p2[0], p2[1], p2[2], p3[0], p3[1], p3[2], shardTile, 'tile', 1, 1, 1);
    drawBeam6(g, p3[0], p3[1], p3[2], p4[0], p4[1], p4[2], forgedIron, 'forged_metal', 1, 1, 1);
    // Outward-swept menacing iron horn barbs crowning each claw elbow
    drawLine6(g, p2[0], p2[1], p2[2], p2[0] + sx * 6, p2[1] + 9, p2[2] + sz * 6, forgedIron, 'forged_metal', 1.1);
  }
  // Exact even..odd 2x2x2 brass-warded crown apex tip peaking cleanly at Y = 182..183 (9.20m exact!)
  fillBox(g, cx - 2, 178, tcz - 2, cx + 1, 180, tcz + 1, copperBronze, 'brass');
  fillBox(g, cx - 1, 179, tcz - 1, cx, 183, tcz, forgedIron, 'forged_metal');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_basalt_plinth`,
      minX: -2.4,
      maxX: 2.4,
      minZ: -2.4,
      maxZ: 1.5,
      topY: 0.6,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_approach_stairs`,
      minX: -0.85,
      maxX: 0.85,
      minZ: 1.5,
      maxZ: 2.85,
      topY: 0.6,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_sentry_bay`,
      minX: -0.65,
      maxX: 0.65,
      minZ: 0.2,
      maxZ: 1.6,
      topY: 0.6,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_watch_platform_deck`,
      minX: -1.75,
      maxX: 1.75,
      minZ: -1.9,
      maxZ: 1.55,
      topY: 6.15,
      bottomY: 6.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishBeaconHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    alertEscalation: ALERT_ESCALATION,
    aoStrength: 1.0,
    heightGroundShade: 0.11,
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
  name: '余烬守望黑曜石尖塔',
  nameEn: 'Cinder Watch-Ward Obsidian Spire',
  biomeId: BIOME_ID,
  canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  fluidContainers,
  forbidStaticWater: true,
  alertEscalation: ALERT_ESCALATION,
  buildVisual,
  build,
});

export default entry;
