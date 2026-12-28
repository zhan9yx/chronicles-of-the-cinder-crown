/**
 * @file src/content/packs/buildings_civic/border_watchtowers_and_outposts/bdr_greyharbor_coastal_causeway_post.js
 * Greyharbor Coastal Causeway Post (`coastal_saltmarsh_harbor`, `kingdom_greyharbor_south`).
 *
 * Sculpted at VS = 0.05m (6.40m W x 5.60m H x 4.80m D -> 128 x 112 x 96 vox):
 * - Dry salt-weathered granite causeway cobbles, oak mooring bollards & undulating barnacle moss
 *   plinth banding (ZERO static water!)
 * - Raised-portcullis oak-and-iron road arch spanning an honest 1.70m W x 2.15m H unobstructed
 *   passage (soaring to 3.05m rounded granite voussoir crown)
 * - Flanking 2-storey salt-weathered stone & blue-slate coastal bridgehead guardhouse with
 *   dormer window, chimney, storm shutters & iron weather-vane mast peaking at exact 5.60m
 * - Hanging Admiralty navy-blue & gold banner (`fabric` + `brass`), gantry brass ship-bell,
 *   coiled hemp mooring ropes & oversized glowing brass fog-lantern (`emissive_rune`)
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawBeam6,
  drawHangingLantern,
  finishBorderHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './border_helpers.js';

export const entryId = 'bdr_greyharbor_coastal_causeway_post';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const ATLAS_BELT_ID = 'eastmere_lowlands';
export const POLITY_ID = 'kingdom_greyharbor_south';
export const DOOR_CLEAR_WIDTH_M = 1.7; // 34 vox clear causeway arch!
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'tile',
  'iron',
  'brass',
  'fabric',
  'glass',
  'foliage',
  'emissive_rune',
]);

// Road arch passage: x in [34..67] (cx = 68 -> offsets -34..-1 = 34 vox = 1.70m clear!)
export const DOOR_PROBE = Object.freeze({
  floorYVox: 2,
  xMinOff: -34,
  xMaxOff: -1,
  minClearHeightVox: 43, // y = 3..45 (2.15m clear rectangular headroom under portcullis tips!)
  zMinOff: -46,
  zMaxOff: 46,
});

function buildGrid() {
  const dimX = 136;
  const dimY = 120;
  const dimZ = 104;
  const cx = 68;
  const cz = 52;

  // Even-aligned bounds -> 0.00% drift across LOD0 & LOD1:
  // x: [4..131] = 128 vox = 6.40m, y: [0..111] = 112 vox = 5.60m, z: [4..99] = 96 vox = 4.80m
  const xMin = 4;
  const xMax = 131;
  const zMin = 4;
  const zMax = 99;
  const yMax = 111;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Salt-weathered coastal granite ashlar & pale sea-salt damp banding (courseH=8 prevents LOD1 striping)
  const seaStoneXY = (x, y, z) => {
    const salt = y < 12 + Math.sin(x * 0.25 + z * 0.2) * 2.5;
    const base = dressedBlockColor(x, y, z, {
      baseHex: salt ? 0x6f7c80 : 0x869096,
      plane: 'xy',
      courseH: 8,
      blockW: 12,
      mortarHex: 0x3b444a,
      variation: 0.08,
      seed: 401,
    });
    return (y >= 11 && y <= 14 && hash2(x >> 1, z >> 1, 403) > 0.52) ? lerpColorHex(base, 0xcad2d4, 0.38) : base;
  };
  const seaStoneZY = (x, y, z) => {
    const salt = y < 12 + Math.sin(z * 0.25 + y * 0.1) * 2.5;
    return dressedBlockColor(x, y, z, {
      baseHex: salt ? 0x68757a : 0x7e888e,
      plane: 'zy',
      courseH: 8,
      blockW: 12,
      mortarHex: 0x374046,
      variation: 0.08,
      seed: 409,
    });
  };
  const causewayXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x7b858b,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x3f474e,
    variation: 0.075,
    seed: 413,
  });
  const quoinSea = (x, y, z) => {
    const n = hash3(x >> 2, y >> 2, z >> 2, 419);
    return n > 0.65 ? 0xa3acb2 : n > 0.3 ? 0x8e989e : 0x768087;
  };
  const tarredOak = paint('timber', 0x453528, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.08 });
  const floorOak = paint('timber', 0x5b4430, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.075 });
  const endgrainOak = () => 0xa8865c;
  const blueSlate = (x, y, z) => {
    const row = Math.floor(y / 3);
    const col = Math.floor((x + (row & 1) * 3) / 6);
    const base = lerpColorHex(0x283e56, 0x426282, hash2(col, row, 421));
    return (y % 3 === 0) ? shadeColorHex(base, 0.8) : base;
  };
  const slateRidge = () => 0x5c7c98;
  const ironDark = paint('metal', 0x262d36, { variance: 0.075 });
  const shipBrass = (x, y, z) => {
    const s = Math.sin(x * 0.25 + y * 0.28 + z * 0.2) * 0.5 + 0.5;
    return lerpColorHex(0x9b742c, 0xe8c456, s * 0.72 + 0.22);
  };
  const admiraltyNavy = (x, y, z) => {
    const w = Math.sin(y * 0.24 + x * 0.16) * 0.5 + 0.5;
    return lerpColorHex(0x162b4f, 0x284778, w * 0.65 + 0.2);
  };
  const hempRope = (x, y, z) => lerpColorHex(0x9e8254, 0xc9af7e, Math.sin(x * 0.5 + z * 0.5 + y * 0.35) * 0.5 + 0.5);
  const windowGlass = (x, y, z) => lerpColorHex(0x88b4cc, 0xcce8f2, Math.sin(x * 0.32 + y * 0.3) * 0.5 + 0.5);
  const seaMoss = (x, y, z) => lerpColorHex(0x3a5b3b, 0x628650, hash2(x >> 1, z >> 1, 431));
  const fogGlow = (x, y, z) => {
    const p = Math.sin(x * 0.44 + y * 0.4 + z * 0.42) * 0.5 + 0.5;
    return p > 0.65 ? 0xfff2b2 : p > 0.3 ? 0xffba38 : 0xe07e18;
  };

  // Causeway road spans x in [34..67] (34 vox = 1.70m clear!)
  const laneX0 = 34;
  const laneX1 = 67;
  const laneCX = 50.5;
  const gateZ0 = cz - 24; // 28
  const gateZ1 = cz + 24; // 76

  // ---------------------------------------------------------------------------
  // 1. Dry Salt-Weathered Stone Causeway Apron & Mooring Bollards (y = 0..2)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const edgeX = Math.min(x - xMin, xMax - x);
      const edgeZ = Math.min(z - zMin, zMax - z);
      if (edgeX < 6 && edgeZ < 6 && (6 - edgeX) + (6 - edgeZ) > 8) continue;

      g.set(x, 0, z, seaStoneXY(x, 0, z), 'stone');
      g.set(x, 1, z, seaStoneXY(x, 1, z), 'stone');
      const inLane = x >= laneX0 && x <= laneX1;
      const wheelRut = inLane && Math.abs(Math.abs(x - laneCX) - 8.5) <= 1.8;
      g.set(x, 2, z, wheelRut ? shadeColorHex(causewayXZ(x, 2, z), 0.84) : causewayXZ(x, 2, z), 'ashlar');
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, seaStoneXY, 'stone');

  // Subtle saltmarsh barnacle/sea-moss tufts along outer foundation corners (zero water!)
  for (const [mx, mz, rx, rz] of [
    [12, 16, 6, 6], [12, 86, 6, 6], [124, 16, 6, 5], [124, 88, 6, 5],
  ]) {
    g.ellipsoid(mx, 2, mz, rx, 2.2, rz, seaMoss, 'foliage');
  }

  // Heavy tarred oak & brass-capped harbor mooring bollards flanking approach corners
  for (const [bx, bz] of [[20, 86], [20, 18], [116, 86], [116, 18]]) {
    g.box(bx - 3, 2, bz - 3, bx + 3, 13, bz + 3, tarredOak, 'timber');
    g.box(bx - 2, 14, bz - 2, bx + 2, 15, bz + 2, shipBrass, 'brass');
    g.box(bx - 4, 9, bz - 4, bx + 4, 10, bz + 4, ironDark, 'iron');
  }
  // Low stone wheel-curbs flanking causeway jambs
  g.box(laneX0 - 4, 2, gateZ0 - 1, laneX0 - 1, 5, gateZ1 + 1, quoinSea, 'ashlar');
  g.box(laneX1 + 1, 2, gateZ0 - 1, laneX1 + 4, 5, gateZ1 + 1, quoinSea, 'ashlar');

  // Coiled Hemp Mooring Rope resting beside front-west bollard!
  const drawRopeCoil = (rx, rz, baseY, outerR, heightVox) => {
    for (let dy = 0; dy < heightVox; dy += 1) {
      const rOuter = outerR - (dy > heightVox - 2 ? 1 : 0);
      const rInner = Math.max(1.5, rOuter - 2.4);
      for (let dz = -Math.ceil(rOuter); dz <= Math.ceil(rOuter); dz += 1) {
        for (let dx = -Math.ceil(rOuter); dx <= Math.ceil(rOuter); dx += 1) {
          const d = Math.hypot(dx, dz);
          if (d <= rOuter && d >= rInner) {
            g.set(rx + dx, baseY + dy, rz + dz, hempRope(rx + dx, baseY + dy, rz + dz), 'fabric');
          }
        }
      }
    }
  };
  drawRopeCoil(22, 78, 3, 5.2, 4);
  drawRopeCoil(76, 84, 3, 4.4, 3);

  // ---------------------------------------------------------------------------
  // 2. Western Salt-Weathered Granite Arch Pier & Raised-Portcullis Road Arch
  // ---------------------------------------------------------------------------
  const archTopY = 72;
  for (let y = 3; y <= archTopY; y += 1) {
    const batter = y < 20 ? Math.round(((20 - y) / 17) * 3) : 0;
    const px0 = 12 - batter;
    const px1 = laneX0 - 1;
    const pz0 = gateZ0 - batter;
    const pz1 = gateZ1 + batter;
    for (let z = pz0; z <= pz1; z += 1) {
      for (let x = px0; x <= px1; x += 1) {
        const nearShell = x <= px0 + 2 || x >= px1 - 2 || z <= pz0 + 2 || z >= pz1 - 2;
        if (!nearShell && y > 4 && y < archTopY - 2) continue;
        const isCorner = (x < px0 + 4 || x > px1 - 4) && (z < pz0 + 4 || z > pz1 - 4);
        if (y === 20 || y === 21 || y >= 69) {
          g.set(x, y, z, quoinSea(x, y, z), 'ashlar');
        } else if (isCorner && Math.floor(y / 6) % 2 === 0) {
          g.set(x, y, z, quoinSea(x, y, z), 'ashlar');
        } else if (x === px0 || x === px1) {
          g.set(x, y, z, seaStoneZY(x, y, z), y < 16 ? 'stone' : 'ashlar');
        } else {
          g.set(x, y, z, seaStoneXY(x, y, z), y < 16 ? 'stone' : 'ashlar');
        }
      }
    }
  }
  // Low blue-slate hipped parapet cap on west pier
  g.box(10, archTopY, gateZ0 - 2, laneX0, archTopY + 3, gateZ1 + 2, quoinSea, 'ashlar');
  for (let i = 0; i <= 10; i += 1) {
    const x0 = 11 + Math.floor(i * 0.7);
    const x1 = 33 - Math.floor(i * 0.7);
    const z0 = gateZ0 - 1 + Math.floor(i * 1.6);
    const z1 = gateZ1 + 1 - Math.floor(i * 1.6);
    if (x0 > x1 || z0 > z1) break;
    g.box(x0, archTopY + 4 + i, z0, x1, archTopY + 4 + i, z1, i === 10 ? slateRidge : blueSlate, 'tile');
  }
  // Brass lighthouse cap finial on west pier roof
  g.box(21, archTopY + 15, cz - 1, 23, archTopY + 19, cz + 1, shipBrass, 'brass');

  // Vaulted Granite Road Arch spanning x: [34..67] cleanly!
  // Rectangular clear opening y = 3..45 (2.15m!), rounded granite arch vault y = 45..62 (3.10m!)
  const archSpringY = 45;
  const archHalfW = 17; // spans [34..67] = 34 vox = 1.70m clear!
  const archCrownY = 62;
  for (let y = archSpringY; y <= archTopY; y += 1) {
    for (let z = gateZ0; z <= gateZ1; z += 1) {
      for (let x = laneX0 - 2; x <= laneX1 + 2; x += 1) {
        const dx = x - laneCX;
        const dy = y - archSpringY;
        const r = Math.hypot(dx, dy);
        if (y < archCrownY && r < archHalfW) continue;
        const isVoussoir = (z <= gateZ0 + 2 || z >= gateZ1 - 2) && r >= archHalfW && r <= archHalfW + 4.5;
        if (isVoussoir) {
          const col = Math.floor(Math.atan2(dy, dx) * 5) % 2 === 0 ? quoinSea(x, y, z) : seaStoneXY(x, y, z);
          g.set(x, y, z, col, 'ashlar');
          if (z === gateZ0) g.set(x, y, gateZ0 - 1, col, 'ashlar');
          if (z === gateZ1) g.set(x, y, gateZ1 + 1, col, 'ashlar');
        } else if (z === gateZ0 || z === gateZ1 || y >= archTopY - 2) {
          g.set(x, y, z, seaStoneXY(x, y, z), 'ashlar');
        } else {
          g.set(x, y, z, seaStoneXY(x, y, z), 'stone');
        }
      }
    }
  }
  // Crenellated maritime parapet walk across arch bridge + planked oak watch deck & hatch
  g.box(laneX0 - 2, archTopY + 1, gateZ0 + 1, laneX1 + 2, archTopY + 2, gateZ1 - 1, floorOak, 'timber');
  g.box(laneX0 + 8, archTopY + 2, cz - 7, laneX0 + 24, archTopY + 3, cz + 7, tarredOak, 'timber');
  g.box(laneX0 + 14, archTopY + 3, cz - 2, laneX0 + 18, archTopY + 3, cz + 2, shipBrass, 'brass');
  for (let x = laneX0 - 2; x <= laneX1 + 2; x += 1) {
    const isMerlon = Math.floor((x - laneX0) / 7) % 2 === 0;
    const h = isMerlon ? archTopY + 10 : archTopY + 6;
    g.box(x, archTopY + 1, gateZ0 - 2, x, h, gateZ0, quoinSea, 'ashlar');
    g.box(x, archTopY + 1, gateZ1, x, h, gateZ1 + 2, quoinSea, 'ashlar');
    if (isMerlon) {
      g.box(x, h + 1, gateZ0 - 2, x, h + 2, gateZ0 + 1, slateRidge, 'tile');
      g.box(x, h + 1, gateZ1 - 1, x, h + 2, gateZ1 + 2, slateRidge, 'tile');
    }
  }

  // Raised Iron-Shod Oak Portcullis inside arch reveal! (Bottom spikes at y = 47 -> clear y <= 45!)
  const portZ = gateZ1 - 5;
  const barBotY = 47; // Keeps honest 2.15m rectangular passage clear!
  for (let bx = laneX0 + 4; bx <= laneX1 - 4; bx += 6) {
    const dyMax = Math.floor(Math.sqrt(Math.max(0, archHalfW * archHalfW - (bx - laneCX) * (bx - laneCX))));
    const topY = archSpringY + dyMax + 2;
    if (topY <= barBotY + 2) continue;
    g.box(bx, barBotY + 2, portZ, bx + 1, topY, portZ + 1, tarredOak, 'timber');
    // Iron-shod tapered portcullis tips pointing downward
    g.box(bx, barBotY, portZ, bx + 1, barBotY + 1, portZ + 1, ironDark, 'iron');
  }
  for (const hy of [barBotY + 4, barBotY + 10]) {
    const span = Math.floor(Math.sqrt(Math.max(0, archHalfW * archHalfW - (hy - archSpringY) * (hy - archSpringY))));
    if (span > 4) {
      g.box(Math.floor(laneCX - span), hy, portZ, Math.ceil(laneCX + span), hy + 1, portZ + 1, tarredOak, 'timber');
      for (let bx = laneX0 + 4; bx <= laneX1 - 4; bx += 6) {
        if (Math.abs(bx - laneCX) <= span) {
          g.box(bx, hy, portZ + 2, bx + 1, hy + 1, portZ + 2, shipBrass, 'brass');
        }
      }
    }
  }

  // Final safety carve guaranteeing honest 34 x 43 vox unobstructed causeway lane!
  g.clearBox(laneX0, 3, zMin, laneX1, 45, zMax);

  // ---------------------------------------------------------------------------
  // 3. Coastal Bridgehead Guardhouse (East, x: 68..122, y: 3..111)
  // ---------------------------------------------------------------------------
  const ghX0 = 68;
  const ghX1 = 122;
  const ghZ0 = gateZ0 - 2; // 26
  const ghZ1 = gateZ1 + 2; // 78
  const ghPlateY = 76;

  // Thick salt-weathered stone guardhouse walls
  for (let y = 3; y <= ghPlateY; y += 1) {
    for (let z = ghZ0; z <= ghZ1; z += 1) {
      for (let x = ghX0; x <= ghX1; x += 1) {
        const nearShell = x <= ghX0 + 2 || x >= ghX1 - 2 || z <= ghZ0 + 2 || z >= ghZ1 - 2;
        if (!nearShell && y > 4 && y < ghPlateY - 2) continue;
        const isCorner = (x < ghX0 + 4 || x > ghX1 - 4) && (z < ghZ0 + 4 || z > ghZ1 - 4);
        if (y === 40 || y === 41 || y >= 73) {
          g.set(x, y, z, quoinSea(x, y, z), 'ashlar');
        } else if (isCorner && Math.floor(y / 6) % 2 === 0) {
          g.set(x, y, z, quoinSea(x, y, z), 'ashlar');
        } else if (x === ghX0 || x === ghX1) {
          g.set(x, y, z, seaStoneZY(x, y, z), y < 14 ? 'stone' : 'ashlar');
        } else {
          g.set(x, y, z, seaStoneXY(x, y, z), y < 14 ? 'stone' : 'ashlar');
        }
      }
    }
  }
  g.box(ghX0 + 2, 2, ghZ0 + 2, ghX1 - 2, 3, ghZ1 - 2, floorOak, 'timber');

  // Front (+Z) recessed arched oak guard door & granite lintel
  g.clearBox(82, 3, ghZ1 - 3, 96, 28, ghZ1 + 1);
  g.box(82, 3, ghZ1 - 3, 96, 28, ghZ1 - 2, tarredOak, 'timber');
  g.box(81, 28, ghZ1 - 1, 97, 30, ghZ1 + 2, quoinSea, 'ashlar');
  g.box(92, 14, ghZ1 - 1, 93, 16, ghZ1 - 1, shipBrass, 'brass');
  // Small timber rain hood awning over door with exposed endgrain brackets
  g.box(80, 31, ghZ1 + 1, 98, 32, ghZ1 + 6, tarredOak, 'timber');
  g.box(80, 33, ghZ1 + 1, 98, 34, ghZ1 + 5, blueSlate, 'tile');
  g.box(81, 29, ghZ1 + 1, 82, 31, ghZ1 + 5, endgrainOak, 'endgrain');
  g.box(96, 29, ghZ1 + 1, 97, 31, ghZ1 + 5, endgrainOak, 'endgrain');

  // Recessed iron-barred watch windows with glowing warm lantern cores
  const addBarredWindowZ = (wx, wy0, wy1, wz, dirZ) => {
    g.clearBox(wx - 6, wy0, wz - dirZ * 3, wx + 6, wy1, wz + dirZ);
    g.box(wx - 6, wy0, wz - dirZ * 3, wx + 6, wy1, wz - dirZ * 2, fogGlow, 'emissive_rune');
    g.box(wx - 5, wy0 + 1, wz - dirZ, wx + 5, wy1 - 1, wz - dirZ, windowGlass, 'glass');
    for (const bx of [wx - 3, wx, wx + 3]) {
      g.box(bx, wy0, wz, bx, wy1, wz, ironDark, 'iron');
    }
    g.box(wx - 7, wy0 - 1, wz - dirZ, wx + 7, wy0, wz + dirZ * 2, quoinSea, 'ashlar');
    g.box(wx - 7, wy1, wz - dirZ, wx + 7, wy1 + 1, wz + dirZ, quoinSea, 'ashlar');
  };
  addBarredWindowZ(96, 50, 64, ghZ1, 1);
  addBarredWindowZ(96, 50, 64, ghZ0, -1);
  addBarredWindowZ(88, 16, 28, ghZ0, -1);

  // Rear (-Z) service door & side (+X) watch window
  g.clearBox(102, 3, ghZ0 - 1, 114, 24, ghZ0 + 3);
  g.box(102, 3, ghZ0 + 2, 114, 24, ghZ0 + 3, tarredOak, 'timber');
  g.clearBox(ghX1 - 3, 48, cz - 7, ghX1 + 1, 64, cz + 7);
  g.box(ghX1 - 3, 48, cz - 7, ghX1 - 2, 64, cz + 7, fogGlow, 'emissive_rune');
  g.box(ghX1 - 1, 49, cz - 6, ghX1, 63, cz + 6, windowGlass, 'glass');
  g.box(ghX1, 48, cz - 1, ghX1, 64, cz, ironDark, 'iron');
  g.box(ghX1, 47, cz - 8, ghX1 + 2, 48, cz + 8, quoinSea, 'ashlar');

  // Steep Blue-Slate Gable Roof (y = 76..102) with Timber Rafters & Storm Dormer
  const roofPeakY = 102;
  const rZ0 = ghZ0 - 5; // 21
  const rZ1 = ghZ1 + 5; // 83
  const rX0 = ghX0 - 3; // 65
  const rX1 = ghX1 + 5; // 127
  for (let y = ghPlateY; y <= roofPeakY; y += 1) {
    const t = (y - ghPlateY) / (roofPeakY - ghPlateY);
    const hz = Math.max(0, Math.round((cz - rZ0) * (1 - t)));
    const zL = cz - hz;
    const zR = cz + hz;
    if (hz > 2) {
      g.box(ghX0, y, zL + 2, ghX0 + 2, y, zR - 2, seaStoneZY, 'ashlar');
      g.box(ghX1 - 1, y, zL + 2, ghX1 + 1, y, zR - 2, seaStoneZY, 'ashlar');
    }
    for (let x = rX0; x <= rX1; x += 1) {
      g.box(x, y, zL, x, y, Math.min(zL + 2, zR), blueSlate, 'tile');
      g.box(x, y, Math.max(zR - 2, zL), x, y, zR, blueSlate, 'tile');
      if (y <= ghPlateY + 4 && x % 8 === 0) {
        g.box(x, y - 2, zL - 1, x + 1, y - 1, zL + 1, tarredOak, 'timber');
        g.box(x, y - 2, zR - 1, x + 1, y - 1, zR + 1, tarredOak, 'timber');
      }
    }
    if (hz <= 2) {
      g.box(rX0, y, cz - 2, rX1, y + 2, cz + 2, slateRidge, 'tile');
    }
  }
  // Exposed bargeboards
  drawBeam6(g, rX1, ghPlateY, rZ0, rX1, roofPeakY, cz, tarredOak, 'timber', 1, 1, 1);
  drawBeam6(g, rX1, ghPlateY, rZ1, rX1, roofPeakY, cz, tarredOak, 'timber', 1, 1, 1);
  // Storm-shuttered south dormer peeking cleanly out of blue-slate roof (mullioned & glazed!)
  g.box(88, 82, cz + 14, 104, 93, cz + 26, tarredOak, 'timber');
  g.box(90, 84, cz + 24, 102, 91, cz + 25, fogGlow, 'emissive_rune');
  g.box(90, 84, cz + 26, 102, 91, cz + 26, windowGlass, 'glass');
  g.box(95, 84, cz + 26, 97, 91, cz + 27, tarredOak, 'timber');
  g.box(90, 87, cz + 26, 102, 88, cz + 27, tarredOak, 'timber');
  g.box(89, 84, cz + 26, 90, 91, cz + 27, tarredOak, 'timber');
  g.box(102, 84, cz + 26, 103, 91, cz + 27, tarredOak, 'timber');
  for (let i = 0; i <= 5; i += 1) {
    g.box(86 + i, 93 + i, cz + 12, 106 - i, 93 + i, cz + 28, blueSlate, 'tile');
  }
  // Salt-weathered stone sea chimney
  g.box(110, 76, 33, 118, 104, 41, seaStoneXY, 'ashlar');
  g.box(109, 103, 32, 119, 105, 42, quoinSea, 'ashlar');
  g.clearBox(112, 101, 35, 116, 106, 39);
  // Iron weather-vane mast peaking at exact yMax = 111 (5.60m!)
  g.box(95, roofPeakY + 1, cz - 1, 97, yMax, cz + 1, ironDark, 'iron');
  g.box(90, yMax - 3, cz, 102, yMax - 2, cz, shipBrass, 'brass');
  g.box(95, yMax - 1, cz - 1, 97, yMax, cz + 1, shipBrass, 'brass');

  // ---------------------------------------------------------------------------
  // 4. Admiralty Navy Banner, Brass Ship-Bell Gantry & Brass Fog-Lantern Davit
  // ---------------------------------------------------------------------------
  // Hanging Admiralty Navy & Gold Banner on solid front guardhouse masonry
  const bnX = 76;
  const bnZ = ghZ1 + 3;
  g.box(bnX - 5, 65, ghZ1 + 1, bnX + 5, 67, bnZ + 1, ironDark, 'iron');
  g.box(bnX - 6, 65, bnZ, bnX - 5, 67, bnZ + 2, shipBrass, 'brass');
  g.box(bnX + 5, 65, bnZ, bnX + 6, 67, bnZ + 2, shipBrass, 'brass');
  for (let y = 41; y <= 64; y += 1) {
    const wave = Math.round(Math.sin((64 - y) * 0.25) * 1.0);
    const half = y < 47 ? Math.max(1, Math.round(4 * ((y - 40) / 7))) : 4;
    for (let dx = -half; dx <= half; dx += 1) {
      const isEmblem = Math.abs(dx) === half || (dx === 0 && y >= 50 && y <= 59) || (y === 55 && Math.abs(dx) <= 2);
      g.box(bnX + dx, y, bnZ + wave, bnX + dx, y, bnZ + wave + 1, isEmblem ? shipBrass : admiraltyNavy, isEmblem ? 'brass' : 'fabric');
    }
  }

  // Timber & Iron Bell Gantry projecting off south-east corner of archway holding BRASS SHIP-BELL!
  const bellX = 72;
  const bellZ = gateZ1 + 10;
  g.box(bellX - 1, 30, gateZ1 + 2, bellX + 1, 32, bellZ + 2, tarredOak, 'timber');
  g.box(bellX - 1, 32, bellZ + 2, bellX + 1, 32, bellZ + 2, endgrainOak, 'endgrain');
  drawBeam6(g, bellX, 22, gateZ1 + 2, bellX, 30, bellZ - 1, tarredOak, 'timber', 1, 1, 0);
  // 2x2 chain + flared domed brass ship-bell + iron clapper tip
  g.box(bellX - 1, 27, bellZ - 1, bellX, 30, bellZ, ironDark, 'iron');
  g.box(bellX - 2, 24, bellZ - 2, bellX + 1, 26, bellZ + 1, shipBrass, 'brass');
  g.box(bellX - 3, 21, bellZ - 3, bellX + 2, 23, bellZ + 2, shipBrass, 'brass');
  g.box(bellX - 1, 19, bellZ - 1, bellX, 21, bellZ, ironDark, 'iron');

  // Oversized Glowing Brass Fog-Lantern mounted on forged-iron davit off west pier front!
  g.box(28, 52, gateZ1 + 1, 31, 55, gateZ1 + 12, ironDark, 'iron');
  drawBeam6(g, 29, 42, gateZ1 + 1, 29, 52, gateZ1 + 9, ironDark, 'iron', 1, 1, 1);
  drawHangingLantern(g, 29, 42, gateZ1 + 10, 52, {
    frameFn: shipBrass,
    frameMat: 'brass',
    capFn: ironDark,
    capMat: 'iron',
    glowFn: fogGlow,
    halfW: 3,
    halfH: 4,
    chainMat: 'iron',
  });
  // Rear departure brass lantern on west pier
  g.box(28, 50, gateZ0 - 11, 31, 53, gateZ0 - 1, ironDark, 'iron');
  drawHangingLantern(g, 29, 41, gateZ0 - 9, 50, {
    frameFn: shipBrass,
    frameMat: 'brass',
    capFn: ironDark,
    capMat: 'iron',
    glowFn: fogGlow,
    halfW: 2,
    halfH: 3,
    chainMat: 'iron',
  });

  // Safety carve ensuring honest 34 x 43 vox unobstructed road passage!
  g.clearBox(laneX0, 3, zMin, laneX1, 45, zMax);

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_causeway_road_arch`,
      minX: -1.7,
      maxX: -0.05,
      minZ: -2.3,
      maxZ: 2.3,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_guardhouse_stoop`,
      minX: 0.4,
      maxX: 2.1,
      minZ: 1.4,
      maxZ: 2.15,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_west_bollard_apron`,
      minX: -2.85,
      maxX: -1.75,
      minZ: -2.15,
      maxZ: 2.15,
      topY: 0.15,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishBorderHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    heightGroundShade: 0.14,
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
  name: '灰港沿海长堤关卡',
  nameEn: 'Greyharbor Coastal Causeway Post',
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
