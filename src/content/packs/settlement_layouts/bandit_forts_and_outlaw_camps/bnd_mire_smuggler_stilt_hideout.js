/**
 * @file src/content/packs/settlement_layouts/bandit_forts_and_outlaw_camps/bnd_mire_smuggler_stilt_hideout.js
 * Mire Smuggler Stilt Hideout (`mistfen_willow_mire`, `black_sail_brotherhood`).
 *
 * Sculpted at VS = 0.05m (7.00m W x 6.00m H x 4.80m D -> 140 x 120 x 96 vox):
 * - Strictly dry peat mudbanks, mossy stones, willow-mire reed tufts & raised duckboard trail (ZERO static fluids!)
 * - Honest 1.80m W x 2.20m H unobstructed central under-stilt haulage passage
 * - Moss-slick weathered-oak stilt-shack perched on gnarled, X-braced pilings with damp algae base tint
 * - Shuttered lookout slit facing approach with propped-open slatted storm shutter
 * - Steep mossy cedar-shingle gable roof paired with slumped tarred-canvas lean-to awning
 * - Cantilevered smuggling hoist boom, wooden-and-iron rope pulley block & hoisted contraband rum cask
 * - Stacked contraband rum casks (including a racked cask with brass spigot!) & Black Sail waxed crates
 * - Eerie green-glass hooded signal lanterns (`emissive_rune` + translucent green `glass`) on swan-neck crane
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only,
 * zero static fluids, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBarrel,
  drawBeam6,
  drawCrate,
  drawHangingLantern,
  finishOutlawHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './bandit_helpers.js';

export const entryId = 'bnd_mire_smuggler_stilt_hideout';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'mistfen_willow_mire';
export const ATLAS_BELT_ID = 'mist_marsh';
export const POLITY_ID = 'black_sail_brotherhood';
export const DOOR_CLEAR_WIDTH_M = 1.8; // 36 vox clear boardwalk passage
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'soil',
  'timber',
  'endgrain',
  'tile',
  'thatch',
  'iron',
  'brass',
  'fabric',
  'foliage',
  'glass',
  'emissive_rune',
]);

// Passage runs straight through Z across x in [58..93] (cx = 74 -> offsets -16..+19 = 36 vox = 1.80m)
export const DOOR_PROBE = Object.freeze({
  floorYVox: 2,
  xMinOff: -16,
  xMaxOff: 19,
  minClearHeightVox: 44, // y = 3..46 (2.20m rectangular headroom beneath stilt platform beams at y = 47)
  zMinOff: -46,
  zMaxOff: 46,
});

function buildGrid() {
  const dimX = 148;
  const dimY = 128;
  const dimZ = 104;
  const cx = 74;
  const cz = 52;

  // Even min / odd max bounds -> 0.00% drift across LOD0 & LOD1:
  // x: [4..143] = 140 vox = 7.00m, y: [0..119] = 120 vox = 6.00m, z: [4..99] = 96 vox = 4.80m
  const xMin = 4;
  const xMax = 143;
  const zMin = 4;
  const zMax = 99;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Mire & smuggler material painters (strictly valid paint() presets)
  const peatMud = (x, y, z) => {
    const n = hash2(x >> 1, z >> 1, 401);
    const fine = hash2(x, z, 409);
    return lerpColorHex(0x2d2a22, 0x4b4232, n * 0.6 + fine * 0.4);
  };
  const dampStone = paint('ashlar', 0x565c53, { plane: 'xz', courseH: 6, blockW: 8, variance: 0.09 });
  const weatheredOakXY = paint('timber', 0x4c4033, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.085 });
  const weatheredOakZY = paint('timber', 0x463b2f, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.085 });
  const duckboardXZ = paint('timber', 0x5f4b34, { plane: 'xz', plankW: 3, plankLen: 18, variance: 0.08 });
  const pilingOak = (x, y, z) => {
    const base = lerpColorHex(0x3a2e22, 0x584632, hash3(x >> 1, y >> 2, z >> 1, 419));
    // Damp moss-algae gradient along the bottom 16 voxels of pilings
    if (y < 16) {
      return lerpColorHex(0x2b3b24, base, y / 16);
    }
    return base;
  };
  const paleEndgrain = (x, y, z) => lerpColorHex(0x887250, 0xb5986c, hash3(x, y, z, 421));
  const darkRumOak = paint('timber', 0x422a1c, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.075 });
  const mossyShingle = (x, y, z) => {
    const tileCol = paint('tile', 0x3b3d3a, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.09 })(x, y, z);
    return hash2(x >> 1, z >> 1, 431) > 0.68 ? lerpColorHex(tileCol, 0x3d5c32, 0.55) : tileCol;
  };
  const marshThatch = paint('thatch', 0x625a3c, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.10 });
  const mossGreen = (x, y, z) => lerpColorHex(0x2c4e2a, 0x537c3b, hash3(x >> 1, y >> 1, z >> 1, 433));
  const willowReed = (x, y, z) => lerpColorHex(0x3f5e32, 0x768942, hash3(x, y, z, 439));
  const tarredCanvas = paint('silk', 0x2d3238, { variance: 0.09 });
  const tarPatch = paint('silk', 0x48382e, { variance: 0.08 });
  const hempRope = paint('silk', 0x9b8255, { variance: 0.08 });
  const ironCol = paint('metal', 0x2a2e33, { variance: 0.075 });
  const brassCol = paint('metal', 0xb89036, { variance: 0.065 });
  const greenGlass = (x, y, z) => {
    const s = Math.sin(x * 0.4 + y * 0.45 + z * 0.35) * 0.5 + 0.5;
    return lerpColorHex(0x22845a, 0x6de8a6, s * 0.6 + 0.2);
  };
  const greenSignalGlow = (x, y, z) => {
    const p = Math.sin(x * 0.5 + y * 0.5 + z * 0.5) * 0.5 + 0.5;
    return p > 0.60 ? 0xb4ffd6 : p > 0.25 ? 0x34f09a : 0x16a868;
  };

  const laneX0 = 58;
  const laneX1 = 93;

  // ---------------------------------------------------------------------------
  // 1. Dry Peat Mudbanks, Stepping Stones, Marsh Reeds & Duckboard Path (y=0..2)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const edgeX = Math.min(x - xMin, xMax - x);
      const edgeZ = Math.min(z - zMin, zMax - z);
      if (edgeX < 6 && edgeZ < 6 && (6 - edgeX) + (6 - edgeZ) > 7) continue;

      const inLane = x >= laneX0 && x <= laneX1;
      g.set(x, 0, z, dampStone(x, 0, z), 'stone');
      g.set(x, 1, z, peatMud(x, 1, z), 'soil');

      if (inLane) {
        // Transverse weathered-oak duckboard slats with dark peat peeking between planks
        const isGap = (z % 4) === 0;
        const isEdgeRunner = x <= laneX0 + 2 || x >= laneX1 - 2;
        if (!isGap || isEdgeRunner) {
          g.set(x, 2, z, duckboardXZ(x, 2, z), 'timber');
        } else {
          g.set(x, 2, z, peatMud(x, 2, z), 'soil');
        }
      } else {
        const mound = hash2(x >> 2, z >> 2, 443) > 0.65;
        const mossy = hash2(x >> 1, z >> 1, 449) > 0.72;
        if (mound) {
          g.set(x, 2, z, mossy ? mossGreen(x, 2, z) : peatMud(x, 2, z), mossy ? 'foliage' : 'soil');
        } else if (hash2(x >> 1, z >> 1, 457) > 0.85) {
          g.set(x, 2, z, dampStone(x, 2, z), 'stone');
        } else {
          g.set(x, 2, z, peatMud(x, 2, z), 'soil');
        }
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, dampStone, 'stone');

  // Dry raised mire soil hummocks + mossy stones + tall willow-mire reeds along outer flanks
  for (const [hx, hz, rx, rz] of [
    [14, 16, 7, 6], [16, 84, 7, 6], [132, 16, 7, 6], [130, 86, 6, 5], [22, 52, 6, 9], [126, 54, 6, 8],
  ]) {
    g.ellipsoid(hx, 2, hz, rx, 2.5, rz, peatMud, 'soil');
    g.ellipsoid(hx, 3, hz, Math.max(2, rx - 2), 1.5, Math.max(2, rz - 2), mossGreen, 'foliage');
  }
  // Tall reed clumps growing strictly outside the boardwalk & dock stacks
  for (const [rx, rz, count] of [
    [12, 18, 4], [14, 80, 5], [24, 88, 3], [134, 18, 4], [134, 80, 5], [104, 88, 3], [46, 16, 4], [104, 16, 4],
  ]) {
    for (let i = 0; i < count; i += 1) {
      const ox = rx + Math.round((hash2(rx, i, 461) - 0.5) * 6);
      const oz = rz + Math.round((hash2(rz, i + 7, 463) - 0.5) * 6);
      const rh = 7 + Math.round(hash2(ox, oz, 467) * 7);
      g.box(ox, 2, oz, ox + 1, 2 + rh, oz + 1, willowReed, 'foliage');
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Gnarled Weathered-Oak Stilt Pilings & X-Bracing (strictly outside x=[58..93]!)
  // ---------------------------------------------------------------------------
  const pilings = [
    // West main stilt cluster
    [22, 32], [22, 52], [22, 72],
    [38, 32], [38, 52], [38, 72],
    [51, 32], [51, 52], [51, 72],
    // East portal & hoist porch stilt cluster
    [98, 32], [98, 52], [98, 72],
    [118, 36], [118, 68],
  ];
  for (const [px, pz] of pilings) {
    // Stone anchor footing embedded in peat at y=0..4 (clamped outside corridor x=[58..93])
    const sx = px <= 51 ? Math.min(px, 51) : Math.max(px, 99);
    g.ellipsoid(sx, 2, pz, 4, 3, 4, dampStone, 'stone');
    // Stout gnarled oak piling rising solidly into deck beams at y=47
    const leanX = px === 51 || px === 98 ? 0 : Math.round((hash2(px, pz, 479) - 0.5) * 1.4);
    drawBeam6(g, px, 1, pz, px + leanX, 47, pz, pilingOak, 'timber', 3, 0, 3);
    // Iron strap rings near mid-height & cap
    g.box(px - 1 + leanX, 24, pz - 1, px + 4 + leanX, 25, pz + 4, ironCol, 'iron');
    g.box(px - 1 + leanX, 42, pz - 1, px + 4 + leanX, 43, pz + 4, ironCol, 'iron');
  }
  // Sturdy X-bracing between west & east stilt bays (never entering x=[58..93]!)
  drawBeam6(g, 24, 6, 33, 50, 42, 33, weatheredOakXY, 'timber', 1, 1, 1);
  drawBeam6(g, 50, 6, 33, 24, 42, 33, weatheredOakXY, 'timber', 1, 1, 1);
  drawBeam6(g, 24, 6, 71, 50, 42, 71, weatheredOakXY, 'timber', 1, 1, 1);
  drawBeam6(g, 50, 6, 71, 24, 42, 71, weatheredOakXY, 'timber', 1, 1, 1);
  drawBeam6(g, 23, 6, 34, 23, 42, 71, weatheredOakZY, 'timber', 1, 1, 1);
  drawBeam6(g, 51, 6, 34, 51, 42, 71, weatheredOakZY, 'timber', 1, 1, 1);
  // East bay cross-braces
  drawBeam6(g, 99, 8, 37, 118, 43, 37, weatheredOakXY, 'timber', 1, 1, 1);
  drawBeam6(g, 99, 8, 68, 118, 43, 68, weatheredOakXY, 'timber', 1, 1, 1);
  drawBeam6(g, 118, 8, 38, 118, 43, 68, weatheredOakZY, 'timber', 1, 1, 1);

  // Diagonal cantilevered knee-braces supporting central shack bridge (strictly y >= 38 outside [58..93] or y >= 47 over lane)
  for (const gz of [32, 46, 58, 72]) {
    g.box(20, 47, gz - 1, 122, 49, gz + 2, pilingOak, 'timber');
    // Exposed sawn endgrain joist tips
    g.box(18, 47, gz, 19, 49, gz + 1, paleEndgrain, 'endgrain');
    g.box(123, 47, gz, 124, 49, gz + 1, paleEndgrain, 'endgrain');
  }

  // ---------------------------------------------------------------------------
  // 3. Elevated Timber Platform & Smuggling Hoist Porch (y = 49..51)
  // ---------------------------------------------------------------------------
  g.box(19, 49, 29, 123, 51, 75, duckboardXZ, 'timber');
  // Porch balustrade railing around west front corner & east hoist porch
  for (const [rx0, rx1, rz] of [[20, 96, 74], [20, 96, 30]]) {
    g.box(rx0, 52, rz, rx1, 53, rz + 1, weatheredOakXY, 'timber');
    g.box(rx0, 60, rz, rx1, 61, rz + 1, weatheredOakXY, 'timber');
    for (let x = rx0; x <= rx1; x += 8) {
      g.box(x, 52, rz, x + 1, 62, rz + 1, pilingOak, 'timber');
    }
  }
  // Open-front hoist safety edge on east porch (x: 118..123 left low for swinging cargo!)
  g.box(121, 52, 30, 122, 62, 32, pilingOak, 'timber');
  g.box(121, 52, 72, 122, 62, 74, pilingOak, 'timber');

  // ---------------------------------------------------------------------------
  // 4. Moss-Slick Weathered-Oak Stilt-Shack (x:22..96, z:32..72, y:52..82)
  // ---------------------------------------------------------------------------
  for (let y = 52; y <= 82; y += 1) {
    for (let z = 32; z <= 72; z += 1) {
      for (let x = 22; x <= 96; x += 1) {
        const onX = x <= 24 || x >= 94;
        const onZ = z <= 34 || z >= 70;
        if (!onX && !onZ) continue;
        // Occasional crooked board patches & moss streaks on damp north/west siding
        const isMoss = (x <= 25 || z <= 35) && hash3(x >> 1, y >> 1, z >> 1, 487) > 0.78 && y < 74;
        if (isMoss) {
          g.set(x, y, z, mossGreen(x, y, z), 'foliage');
        } else {
          g.set(x, y, z, onX ? weatheredOakZY(x, y, z) : weatheredOakXY(x, y, z), 'timber');
        }
      }
    }
  }
  // Corner framing posts & iron angle plates
  for (const px of [21, 94]) {
    for (const pz of [31, 70]) {
      g.box(px, 51, pz, px + 3, 84, pz + 3, pilingOak, 'timber');
    }
  }
  // Shuttered lookout slit facing +Z road approach (x:44..72, y:63..71)
  g.clearBox(44, 64, 69, 72, 70, 73);
  g.box(43, 62, 70, 73, 64, 73, pilingOak, 'timber'); // thick sill
  g.box(43, 70, 70, 73, 72, 73, pilingOak, 'timber'); // lintel
  // Barred vertical shutter slats framing spy-slit gap + faint watchful emerald lantern gleam deep inside!
  g.box(46, 65, 68, 70, 68, 69, greenSignalGlow, 'emissive_rune');
  for (const mx of [52, 63]) {
    g.box(mx, 64, 70, mx + 1, 70, 71, ironCol, 'iron');
  }
  // Propped-open slatted timber storm shutter angled outward over the lookout slit
  g.box(42, 71, 73, 74, 72, 79, weatheredOakXY, 'timber');
  drawBeam6(g, 44, 63, 72, 44, 71, 78, pilingOak, 'timber', 1, 0, 0);
  drawBeam6(g, 71, 63, 72, 71, 71, 78, pilingOak, 'timber', 1, 0, 0);
  // Contraband hatch door on east porch face (+X wall of shack at z:45..58)
  g.clearBox(93, 52, 45, 97, 73, 58);
  g.box(94, 52, 44, 96, 74, 46, pilingOak, 'timber');
  g.box(94, 52, 57, 96, 74, 59, pilingOak, 'timber');
  g.box(94, 73, 44, 96, 75, 59, pilingOak, 'timber');
  // Pinned-back ajar timber hatch door leaf on side hinges
  g.box(97, 53, 59, 98, 72, 68, weatheredOakZY, 'timber');
  g.box(98, 57, 59, 99, 59, 67, ironCol, 'iron');
  g.box(98, 67, 59, 99, 69, 67, ironCol, 'iron');
  // Rear wooden plank ladder leading down from rear balcony (-Z) to marsh mudbank (x:30..36)
  drawBeam6(g, 30, 2, 18, 30, 52, 29, pilingOak, 'timber', 1, 0, 1);
  drawBeam6(g, 37, 2, 18, 37, 52, 29, pilingOak, 'timber', 1, 0, 1);
  for (let i = 0; i <= 10; i += 1) {
    const t = i / 10;
    const ry = Math.round(5 + t * 44);
    const rz = Math.round(19 + t * 9);
    g.box(31, ry, rz, 36, ry + 1, rz + 1, duckboardXZ, 'timber');
  }

  // ---------------------------------------------------------------------------
  // 5. Steep Mossy Shingle Gable Roof + Tall Crooked Stovepipe Chimney (y = 119!)
  // ---------------------------------------------------------------------------
  for (let x = 18; x <= 99; x += 1) {
    for (let dz = -24; dz <= 24; dz += 1) {
      const z = 52 + dz;
      const absD = Math.abs(dz);
      const yBase = Math.round(105 - absD * 0.94);
      // Exposed rafter tails at gable eaves
      if (x % 8 === 0 && absD >= 18) {
        g.box(x, yBase - 2, z, x + 1, yBase - 1, z, paleEndgrain, 'endgrain');
      }
      for (let t = 0; t <= 2; t += 1) {
        const y = yBase + t;
        const isThatchEdge = absD >= 22 && hash2(x, z, 491) > 0.65;
        const isMossPad = t === 2 && hash2(x >> 1, z >> 1, 499) > 0.72;
        if (isMossPad) {
          g.set(x, y, z, mossGreen(x, y, z), 'foliage');
        } else if (isThatchEdge) {
          g.set(x, y, z, marshThatch(x, y, z), 'thatch');
        } else {
          g.set(x, y, z, mossyShingle(x, y, z), 'tile');
        }
      }
    }
    // Dark weathered timber ridge beam
    g.box(x, 107, 51, x, 108, 53, pilingOak, 'timber');
  }
  // Seal west & east gable triangles
  for (const gx of [22, 95]) {
    for (let dz = -20; dz <= 20; dz += 1) {
      const yTop = Math.round(105 - Math.abs(dz) * 0.94);
      for (let y = 82; y <= yTop; y += 1) {
        g.set(gx, y, 52 + dz, weatheredOakZY(gx, y, 52 + dz), 'timber');
      }
    }
  }
  // Tall crooked iron stovepipe chimney rising on west shack ridge to EXACT y = 118..119 (6.00m!)
  g.box(36, 94, 46, 40, 108, 50, ironCol, 'iron');
  g.box(36, 108, 46, 39, 117, 49, ironCol, 'iron');
  // Even-aligned rain-hood cap pinned at y = 118..119 (6.00m on LOD0 & LOD1!)
  g.box(34, 116, 44, 41, 117, 51, ironCol, 'iron');
  g.box(36, 118, 46, 39, 119, 49, brassCol, 'brass');
  // Iron guy brace connecting chimney down into shingle slope
  drawBeam6(g, 36, 108, 47, 30, 101, 47, ironCol, 'iron', 0, 0, 1);

  // ---------------------------------------------------------------------------
  // 6. Tarred Canvas Lean-To Awning Over East Hoist Porch
  // ---------------------------------------------------------------------------
  // Support posts rising on east porch corners (x:118..120)
  g.box(118, 51, 32, 120, 72, 34, pilingOak, 'timber');
  g.box(118, 51, 70, 120, 72, 72, pilingOak, 'timber');
  // Cross eaves beam
  g.box(118, 70, 31, 120, 72, 73, pilingOak, 'timber');
  // Slumped tarred canvas lean-to sheet stretching from shack east wall (x:95, y:83) to posts (x:122, y:70)
  drawBeam6(g, 95, 82, 32, 120, 70, 32, pilingOak, 'timber', 1, 1, 1);
  drawBeam6(g, 95, 82, 72, 120, 70, 72, pilingOak, 'timber', 1, 1, 1);
  for (let z = 30; z <= 74; z += 1) {
    for (let x = 95; x <= 123; x += 1) {
      const t = (x - 95) / 28;
      const sag = Math.sin(t * Math.PI) * 1.6;
      const cy = Math.round(83 - t * 13 - sag);
      const isPatch = x >= 106 && x <= 114 && z >= 46 && z <= 56;
      g.box(x, cy, z, x, cy + 1, z, isPatch ? tarPatch : tarredCanvas, 'fabric');
      // Scalloped tarred drip edge overhanging east beam
      if (x === 123 && z % 3 !== 0) {
        g.box(x, cy - 2, z, x, cy - 1, z, tarredCanvas, 'fabric');
      }
    }
  }
  // Small tattered Black Sail smuggler pennant hanging off east hoist boom tip underside collar
  for (let dx = 1; dx <= 12; dx += 1) {
    const h = Math.max(2, 5 - Math.floor(dx / 3));
    g.box(134 - dx, 84 - h, 50, 134 - dx, 84, 51, dx % 4 === 0 ? tarPatch : tarredCanvas, 'fabric');
  }

  // ---------------------------------------------------------------------------
  // 7. Cantilevered Smuggling Hoist Boom, Rope Pulley Block & Hanging Rum Cask
  // ---------------------------------------------------------------------------
  // Heavy angled oak hoist crane boom jutting out from east gable peak (x:95..138, y:86)
  g.box(94, 85, 50, 138, 88, 53, pilingOak, 'timber');
  g.box(137, 85, 50, 138, 88, 53, paleEndgrain, 'endgrain');
  // Diagonal support strut bracing hoist boom solidly into shack east wall
  drawBeam6(g, 96, 68, 51, 122, 86, 51, pilingOak, 'timber', 1, 1, 1);
  // Iron bracket band & end stop on hoist boom tip
  g.box(132, 84, 49, 135, 89, 54, ironCol, 'iron');
  // Wooden-and-iron pulley wheel block slung directly under boom at x=133, z=51
  g.box(131, 77, 49, 135, 84, 53, ironCol, 'iron');
  g.box(132, 78, 50, 134, 82, 52, brassCol, 'brass'); // brass pulley axle/wheel
  // Thick 2x2 braided hemp hoist rope running continuously from pulley down to slung cask (y=36..77)
  g.box(132, 36, 51, 133, 77, 52, hempRope, 'fabric');
  // Rope sling harness wrapping the hoisted contraband rum cask (x:127..138, y:26..37)
  drawBarrel(g, 132, 26, 51, {
    radius: 3.6,
    height: 11,
    woodFn: darkRumOak,
    ironFn: ironCol,
    topFn: paleEndgrain,
  });
  g.box(128, 30, 50, 136, 32, 52, hempRope, 'fabric'); // horizontal sling band
  g.box(131, 25, 50, 133, 38, 52, hempRope, 'fabric'); // vertical harness strap
  // Guide mooring rope dropping solidly to grounded stacked rum casks below -> ZERO rawPruned at LOD1!
  drawBeam6(g, 132, 13, 51, 132, 26, 51, hempRope, 'fabric', 1, 0, 1);

  // Stacked contraband rum casks & Black Sail waxed cargo boxes (East dock & West corner)
  drawBarrel(g, 132, 3, 51, { radius: 3.8, height: 11, woodFn: darkRumOak, ironFn: ironCol, topFn: paleEndgrain });
  drawBarrel(g, 127, 3, 42, { radius: 3.6, height: 11, woodFn: darkRumOak, ironFn: ironCol, topFn: paleEndgrain });
  // Racked horizontal rum barrel on timber chocks with brass tap spigot!
  g.box(106, 3, 58, 114, 5, 68, pilingOak, 'timber');
  for (let dz = -4; dz <= 4; dz += 1) {
    for (let dy = -4; dy <= 4; dy += 1) {
      if (dy * dy + dz * dz > 14.5) continue;
      const isHoop = Math.abs(dz) === 2;
      g.box(106, 9 + dy, 63 + dz, 114, 9 + dy, 63 + dz, isHoop ? ironCol : darkRumOak, isHoop ? 'iron' : 'timber');
    }
  }
  g.box(115, 8, 62, 117, 10, 64, brassCol, 'brass'); // brass pouring spigot
  // Black-tarred waxed smuggling crates tucked cleanly outside lane x=[58..93]
  drawCrate(g, 28, 3, 36, 40, 14, 48, darkRumOak, tarredCanvas, ironCol, 'fabric');
  drawCrate(g, 30, 15, 38, 39, 23, 46, darkRumOak, weatheredOakXY, ironCol);
  drawCrate(g, 104, 3, 38, 115, 13, 49, darkRumOak, tarredCanvas, ironCol, 'fabric');
  drawBarrel(g, 46, 3, 42, { radius: 3.4, height: 10, woodFn: darkRumOak, ironFn: ironCol, topFn: paleEndgrain });

  // ---------------------------------------------------------------------------
  // 8. Eerie Green-Glass Hooded Signal Lanterns (`emissive_rune` + `glass`)
  // ---------------------------------------------------------------------------
  // Iconic swan-neck iron crane jutting forward from shack front gable (+Z: 82)
  g.box(50, 72, 72, 52, 75, 84, ironCol, 'iron');
  drawBeam6(g, 51, 66, 72, 51, 73, 79, ironCol, 'iron', 0, 1, 0);
  drawHangingLantern(g, 51, 62, 82, 72, {
    frameFn: ironCol,
    capFn: brassCol,
    glowFn: greenSignalGlow,
    glassFn: greenGlass,
    halfW: 3,
    halfH: 4,
  });
  // Secondary boardwalk hooded green signal lantern on east front piling (x:100, z:78)
  g.box(97, 40, 72, 102, 42, 79, ironCol, 'iron');
  drawHangingLantern(g, 100, 32, 78, 40, {
    frameFn: ironCol,
    capFn: brassCol,
    glowFn: greenSignalGlow,
    glassFn: greenGlass,
    halfW: 2,
    halfH: 3,
  });
  // Rear departure hooded lantern overlooking marsh trail (-Z) strictly clear of x=[58..93]
  g.box(98, 42, 23, 101, 44, 33, ironCol, 'iron');
  drawHangingLantern(g, 99, 34, 25, 42, {
    frameFn: ironCol,
    capFn: brassCol,
    glowFn: greenSignalGlow,
    glassFn: greenGlass,
    halfW: 2,
    halfH: 3,
  });

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_duckboard_passage`,
      minX: -0.8,
      maxX: 1.0,
      minZ: -2.3,
      maxZ: 2.3,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_hoist_porch_deck`,
      minX: 1.1,
      maxX: 2.45,
      minZ: -1.1,
      maxZ: 1.1,
      topY: 2.6,
      bottomY: 2.35,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_east_rum_dock`,
      minX: 1.5,
      maxX: 3.1,
      minZ: -0.6,
      maxZ: 0.9,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'soil',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishOutlawHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    heightGroundShade: 0.15,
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
  name: '雾泽私枭高脚暗栈',
  nameEn: 'Mire Smuggler Stilt Hideout',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  forbidStaticWater,
  surfaceSpans: SURFACE_SPANS,
  doorProbe: DOOR_PROBE,
  buildVisual,
  build,
});

export default entry;
