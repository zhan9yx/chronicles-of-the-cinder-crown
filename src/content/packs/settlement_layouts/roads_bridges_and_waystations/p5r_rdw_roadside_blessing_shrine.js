/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p5r_rdw_roadside_blessing_shrine.js
 * Session 5 Phase 5 (Wave P5F17 / Seat neon03) standalone Relic V3.2 module:
 * `c10_rdw_roadside_blessing_shrine` (pack_c10_roads_bridges_and_waystations).
 *
 * Sculpted Roadside Rain-Sheltered Blessing Shrine
 * (`遮雨祈福龛` / `Roadside Rain-Sheltered Blessing Shrine`):
 * - Two-tier mossy mountain bluestone stepped base and ashlar pedestal
 *   grounded flush at y = 0 across both LOD0 and LOD1 (`timber_cedar`).
 * - Aged cedar timber wayside shrine pavilion with overhanging fluted
 *   grey-tile gable rain roof, carved brackets, crimson blessing plaque, and
 *   hanging forged-bronze eave bells (`timber_cedar` + `metallic_forged`).
 * - Open front shrine niche housing a serene carved road-guardian stone idol
 *   and a coarse terracotta offering plate heaped with crimson apples and
 *   golden autumn pears (`timber_cedar`).
 * - Front-right forged-bronze ever-burning traveler's lantern with warm glass
 *   walls and glowing wick flame (`metallic_forged` + `translucent_crystal` +
 *   `emissive_glow`), paired with a small stone incense burner.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c10_rdw_roadside_blessing_shrine';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c10_roads_bridges_and_waystations';
export const VOXEL_SIZE = 0.028;

const VS = VOXEL_SIZE;
const GRID_W = 52;
const GRID_H = 66;
const GRID_D = 50;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '遮雨祈福龛',
  nameEn: 'Roadside Rain-Sheltered Blessing Shrine',
  category: 'relic',
  subCategory: 'wayside_shrine',
  voxelSizeMeters: VOXEL_SIZE,
  material: Object.freeze({ primary: 'mountain_bluestone', accent: 'grey_clay_tile_and_cedar' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['relic', 'shrine', 'roadside', 'lantern', 'waystation', 'blessing']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.32, 1.76, 1.24]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([1.32, 1.76, 1.24]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'eave_blessing_bells',
    mode: 'actuator',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([0, 1.20, 0.36]),
    minAngleRad: -0.18,
    maxAngleRad: 0.18,
    description: 'Twin forged-bronze blessing bells suspended from the front rain-roof eaves',
  }),
]);

/**
 * Sculpts the two-tier weathered mountain bluestone stepped base and ashlar
 * pedestal grounded strictly flush at gy = 0..16.
 */
function buildBluestonePedestal(g, pal) {
  const cx = 26;
  const cz = 25;

  // 1. Lower mountain bluestone flagstone step (gy = 0..4)
  for (let y = 0; y <= 4; y += 1) {
    const halfW = 19;
    const halfD = 18;
    for (let dz = -halfD; dz <= halfD; dz += 1) {
      for (let dx = -halfW; dx <= halfW; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > 33) continue;
        const gx = cx + dx;
        const gz = cz + dz;
        const isEdge = Math.abs(dx) >= halfW - 1 || Math.abs(dz) >= halfD - 1;
        const isMoss = y === 4 && isEdge && ((gx * 7 + gz * 11) % 5 <= 1);
        const isSeam = (Math.abs(dx) % 7 === 0) || (Math.abs(dz) % 6 === 0);

        let col;
        if (isMoss) {
          col = ((gx + gz) & 1) === 0 ? pal.mossBright(gx, y, gz) : pal.mossDeep(gx, y, gz);
        } else if (y === 0) {
          col = pal.slateDark(gx, y, gz);
        } else if (isSeam) {
          col = pal.slateSeam(gx, y, gz);
        } else {
          col = isEdge ? pal.slateLight(gx, y, gz) : pal.slateMain(gx, y, gz);
        }
        g.set(gx, y, gz, col, 'timber_cedar');
      }
    }
  }

  // 2. Solid bluestone shrine pedestal & overhanging stone coping slab (gy = 5..16)
  for (let y = 5; y <= 16; y += 1) {
    const isCoping = y >= 15;
    const halfW = isCoping ? 16 : 14;
    const halfD = isCoping ? 15 : 13;
    for (let dz = -halfD; dz <= halfD; dz += 1) {
      for (let dx = -halfW; dx <= halfW; dx += 1) {
        const gx = cx + dx;
        const gz = cz + dz;
        const isSeam = !isCoping && (((Math.abs(dx) + (y >= 10 ? 3 : 0)) % 7 === 0) || y === 10);
        const isMoss = y === 16 && (Math.abs(dx) >= 14 || Math.abs(dz) >= 13) && ((gx * 5 + gz * 3) % 4 === 0);
        let col;
        if (isMoss) {
          col = pal.mossDeep(gx, y, gz);
        } else if (isCoping) {
          col = pal.slateLight(gx, y, gz);
        } else {
          col = isSeam ? pal.slateSeam(gx, y, gz) : pal.slateMain(gx, y, gz);
        }
        g.set(gx, y, gz, col, 'timber_cedar');
      }
    }
  }
}

/**
 * Sculpts the cedar timber wayside shrine pavilion, hollow open niche cavity,
 * fluted grey-tile gable rain roof, crimson blessing plaque, and hanging
 * forged-bronze eave bells (`gy = 17..62`).
 */
function buildTimberShrineAndGreyTileRoof(g, pal) {
  const cx = 26;
  const xMin = 13;
  const xMax = 39;
  const zMin = 13;
  const zMax = 34;

  // 1. Cedar timber shrine floor deck (gy = 17..18)
  for (let y = 17; y <= 18; y += 1) {
    for (let z = zMin; z <= zMax + 2; z += 1) {
      for (let x = xMin; x <= xMax; x += 1) {
        const isPlank = (x % 4 === 0);
        g.set(x, y, z, isPlank ? pal.cedarDark(x, y, z) : pal.cedarMain(x, y, z), 'timber_cedar');
      }
    }
  }

  // 2. Four sturdy cedar corner posts & enclosed rear/side sanctuary walls (gy = 19..41)
  for (let y = 19; y <= 41; y += 1) {
    for (let z = zMin; z <= zMax; z += 1) {
      for (let x = xMin; x <= xMax; x += 1) {
        const isCornerPost =
          (x <= xMin + 2 || x >= xMax - 2) &&
          (z <= zMin + 2 || z >= zMax - 2);
        const isRearWall = z <= zMin + 1;
        const isSideWall = (x <= xMin + 1 || x >= xMax - 1) && z <= zMax - 2;
        const isTopBeam = y >= 39 && (x <= xMin + 2 || x >= xMax - 2 || z <= zMin + 2 || z >= zMax - 2);

        if (isCornerPost || isTopBeam) {
          const isBracket = y === 39 && isCornerPost;
          g.set(
            x,
            y,
            z,
            isBracket ? pal.bronzeMain(x, y, z) : pal.cedarDark(x, y, z),
            isBracket ? 'metallic_forged' : 'timber_cedar',
          );
        } else if (isRearWall || isSideWall) {
          // Carved wooden lattice window opening in upper side walls (gy = 28..35)
          const isSideLattice = isSideWall && !isRearWall && y >= 28 && y <= 35 && z >= 19 && z <= 27;
          if (isSideLattice && ((y % 2 === 0) || (z % 2 === 0))) {
            g.clear(x, y, z);
            continue;
          }
          const isSlat = (x % 3 === 0) || (z % 3 === 0);
          g.set(x, y, z, isSlat ? pal.cedarDark(x, y, z) : pal.cedarWarm(x, y, z), 'timber_cedar');
        }
      }
    }
  }

  // Carved crimson & gold-trimmed blessing plaque centered under front lintel (x = 21..31, z = zMax, gy = 36..39)
  for (let y = 36; y <= 39; y += 1) {
    for (let x = 21; x <= 31; x += 1) {
      const isFrame = y === 36 || y === 39 || x === 21 || x === 31;
      g.set(
        x,
        y,
        zMax + 1,
        isFrame ? pal.bronzeBright(x, y, zMax + 1) : pal.plaqueCrimson(x, y, zMax + 1),
        isFrame ? 'metallic_forged' : 'timber_cedar',
      );
    }
  }

  // 3. Overhanging gently curved grey-tile gable rain roof (gy = 41..61)
  // Ridge runs left-to-right along X (x = 7..45), slopes down forward (+Z) and backward (-Z) from z = 24
  const ridgeZ = 24;
  for (let x = 7; x <= 45; x += 1) {
    // Upturned traditional eave lift near both X gable ends
    const endDist = Math.max(0, Math.abs(x - cx) - 13);
    const eaveLift = Math.round(endDist * 0.25);

    for (let z = 7; z <= 41; z += 1) {
      const dz = Math.abs(z - ridgeZ);
      if (dz > 17) continue;
      // Gently concave sweeping roof slope
      const slopeY = Math.round(57 - dz * 0.94 + (dz * dz) * 0.008) + eaveLift;

      // Solid roof sheathing + fluted grey clay tiles (2 voxels thick)
      for (let dy = 0; dy <= 1; dy += 1) {
        const y = slopeY - dy;
        const isFluteCrest = (x % 2 === 0);
        const isEaveEdge = dz >= 16 || x <= 8 || x >= 44;
        const isRoofMoss = dy === 0 && dz >= 11 && ((x * 5 + z * 7) % 13 === 0);

        let col;
        if (dy === 1) {
          col = pal.cedarDark(x, y, z);
        } else if (isRoofMoss) {
          col = pal.mossDeep(x, y, z);
        } else if (isEaveEdge) {
          col = pal.tileRidge(x, y, z);
        } else {
          col = isFluteCrest ? pal.tileLight(x, y, z) : pal.tileMain(x, y, z);
        }
        g.set(x, y, z, col, 'timber_cedar');
      }
    }

    // Raised grey-tile roof ridge beam & bronze end finials (z = ridgeZ - 1 .. ridgeZ + 1)
    const ridgeY = 58 + eaveLift;
    for (let dz = -1; dz <= 1; dz += 1) {
      const isFinial = x <= 8 || x >= 44;
      g.set(
        x,
        ridgeY,
        ridgeZ + dz,
        isFinial ? pal.bronzeBright(x, ridgeY, ridgeZ + dz) : pal.tileRidge(x, ridgeY, ridgeZ + dz),
        isFinial ? 'metallic_forged' : 'timber_cedar',
      );
      if (dz === 0) {
        g.set(
          x,
          ridgeY + 1,
          ridgeZ,
          isFinial ? pal.bronzeBright(x, ridgeY + 1, ridgeZ) : pal.tileLight(x, ridgeY + 1, ridgeZ),
          isFinial ? 'metallic_forged' : 'timber_cedar',
        );
      }
    }
  }

  // Timber gable infill triangles under left & right roof ends (x = 13..14 and x = 38..39)
  for (const gx of [13, 14, 38, 39]) {
    for (let z = 14; z <= 33; z += 1) {
      const dz = Math.abs(z - ridgeZ);
      const maxY = Math.round(55 - dz * 0.94);
      for (let y = 42; y <= maxY; y += 1) {
        g.set(gx, y, z, (y % 3 === 0) ? pal.cedarDark(gx, y, z) : pal.cedarMain(gx, y, z), 'timber_cedar');
      }
    }
  }

  // 4. Twin hanging forged-bronze eave wind bells at front roof corners (gy = 38..43)
  for (const bx of [10, 42]) {
    const bz = 38;
    // Hanging bronze chain
    g.set(bx, 43, bz, pal.bronzeMain(bx, 43, bz), 'metallic_forged');
    g.set(bx, 42, bz, pal.bronzeMain(bx, 42, bz), 'metallic_forged');
    // Bell dome (gy = 39..41)
    for (let y = 39; y <= 41; y += 1) {
      const rBell = y === 39 ? 1.5 : 1.1;
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (Math.hypot(dx, dz) > rBell) continue;
          g.set(bx + dx, y, bz + dz, y === 41 ? pal.bronzeBright(bx + dx, y, bz + dz) : pal.bronzeMain(bx + dx, y, bz + dz), 'metallic_forged');
        }
      }
    }
    // Wind catcher clapper
    g.set(bx, 38, bz, pal.bronzeBright(bx, 38, bz), 'metallic_forged');
  }
}

/**
 * Sculpts the road-guardian stone idol and coarse terracotta fruit offering
 * plate inside the open shrine niche (`gy = 19..35`).
 */
function buildGuardianIdolAndFruitPlate(g, pal) {
  const cx = 26;
  const iz = 20;

  // 1. Carved stone lotus base & road-guardian idol (gy = 19..35)
  for (let y = 19; y <= 21; y += 1) {
    const r = y === 20 ? 5.2 : 4.5;
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        if (Math.hypot(dx, dz) > r) continue;
        g.set(cx + dx, y, iz + dz, pal.idolShadow(cx + dx, y, iz + dz), 'stone_ashlar');
      }
    }
  }
  // Seated guardian torso with crimson traveler blessing bib (gy = 22..29)
  for (let y = 22; y <= 29; y += 1) {
    const rX = 4.2 - ((y - 22) / 7) * 1.1;
    const rZ = 3.4 - ((y - 22) / 7) * 0.8;
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        if (Math.hypot(dx / rX, dz / rZ) > 1.0) continue;
        const gx = cx + dx;
        const gz = iz + dz;
        const isCrimsonBib = y >= 25 && y <= 28 && dz >= 1 && Math.abs(dx) <= 2;
        g.set(gx, y, gz, isCrimsonBib ? pal.plaqueCrimson(gx, y, gz) : pal.idolStone(gx, y, gz), 'stone_ashlar');
      }
    }
  }
  // Guardian serene rounded stone head & carved rear mandorla halo (gy = 30..35)
  for (let y = 30; y <= 34; y += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if (Math.hypot(dx, (y - 32) * 1.05, dz) > 2.4) continue;
        g.set(cx + dx, y, iz + dz, pal.idolLight(cx + dx, y, iz + dz), 'stone_ashlar');
      }
    }
  }
  // Stone mandorla halo plate behind the idol (z = iz - 3, gy = 25..36)
  for (let y = 25; y <= 36; y += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      if (Math.hypot(dx / 4.8, (y - 30.5) / 5.6) > 1.0) continue;
      g.set(cx + dx, y, iz - 3, pal.idolShadow(cx + dx, y, iz - 3), 'stone_ashlar');
    }
  }

  // 2. Coarse terracotta offering plate heaped with apples & golden pears (cx = 26, pz = 28, gy = 19..24)
  const pz = 28;
  for (let dz = -4; dz <= 4; dz += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const e = Math.hypot(dx / 4.8, dz / 4.0);
      if (e > 1.0) continue;
      const gx = cx + dx;
      const gz = pz + dz;
      g.set(gx, 19, gz, pal.terraDark(gx, 19, gz), 'clay_terracotta');
      if (e >= 0.72) {
        g.set(gx, 20, gz, pal.terraMain(gx, 20, gz), 'clay_terracotta');
      }
    }
  }
  // Heaped mountain fruit offerings (crimson apples & golden pears, gy = 20..23)
  const fruits = [
    { fx: cx - 2, fz: pz, kind: 'apple' },
    { fx: cx + 2, fz: pz, kind: 'pear' },
    { fx: cx, fz: pz - 1, kind: 'apple' },
    { fx: cx, fz: pz + 1, kind: 'pear' },
    { fx: cx, fz: pz, yOff: 2, kind: 'apple' },
  ];
  for (const fr of fruits) {
    const y0 = 20 + (fr.yOff || 0);
    for (let dy = 0; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (Math.abs(dx) + Math.abs(dz) > 1 && dy === 1) continue;
          const gx = fr.fx + dx;
          const gy = y0 + dy;
          const gz = fr.fz + dz;
          const col = fr.kind === 'apple' ? pal.appleRed(gx, gy, gz) : pal.pearGold(gx, gy, gz);
          g.set(gx, gy, gz, col, 'timber_cedar');
        }
      }
    }
  }
}

/**
 * Sculpts the night-traveler's ever-burning forged-bronze lantern on the
 * front-right terrace (`lx = 35, lz = 37, gy = 17..35`) and a small stone
 * incense burner with glowing tips on the front-left (`ix = 18, iz = 35`).
 */
function buildEverBurningLanternAndIncense(g, pal) {
  // 1. Ever-burning forged-bronze traveler's lantern (lx = 35, lz = 36, gy = 17..35)
  const lx = 35;
  const lz = 36;

  // Stepped bronze lantern pedestal & slender shaft (gy = 17..23)
  for (let y = 17; y <= 23; y += 1) {
    const r = y <= 18 ? 3.2 : (y === 23 ? 3.0 : 1.5);
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if (Math.hypot(dx, dz) > r) continue;
        g.set(lx + dx, y, lz + dz, y === 23 ? pal.bronzeBright(lx + dx, y, lz + dz) : pal.bronzeMain(lx + dx, y, lz + dz), 'metallic_forged');
      }
    }
  }

  // Bronze lantern chamber posts, warm translucent glass panes & glowing wick flame (gy = 24..30)
  for (let y = 24; y <= 30; y += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        if (ax + az > 5) continue;
        const gx = lx + dx;
        const gz = lz + dz;
        const isPost = (ax === 3 && az === 2) || (ax === 2 && az === 3) || (ax === 3 && az === 3);
        const isGlass = (ax === 3 || az === 3) && !isPost;

        if (isPost) {
          g.set(gx, y, gz, pal.bronzeMain(gx, y, gz), 'metallic_forged');
        } else if (isGlass) {
          g.set(gx, y, gz, pal.lanternGlass(gx, y, gz), 'translucent_crystal');
        } else if (y >= 25 && y <= 29 && Math.hypot(dx, dz, (y - 27) * 0.85) <= 1.7) {
          const col = (y === 27 && dx === 0 && dz === 0) ? pal.flameWhiteGold(gx, y, gz) : pal.flameAmber(gx, y, gz);
          g.set(gx, y, gz, col, 'emissive_glow');
        }
      }
    }
  }

  // Stepped bronze pagoda roof cap & lotus finial (gy = 31..35)
  for (let y = 31; y <= 34; y += 1) {
    const span = Math.max(1, 4 - (y - 31));
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > span + 1) continue;
        g.set(lx + dx, y, lz + dz, y >= 33 ? pal.bronzeBright(lx + dx, y, lz + dz) : pal.bronzeMain(lx + dx, y, lz + dz), 'metallic_forged');
      }
    }
  }
  g.set(lx, 35, lz, pal.bronzeBright(lx, 35, lz), 'metallic_forged');

  // 2. Small stone incense burner with glowing red incense tips on front-left (ix = 18, iz = 35, gy = 19..23)
  const ix = 18;
  const iz = 35;
  for (let y = 19; y <= 21; y += 1) {
    const r = y === 19 ? 2.1 : 2.5;
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if (Math.hypot(dx, dz) > r) continue;
        const gx = ix + dx;
        const gz = iz + dz;
        const isAsh = y === 21 && Math.hypot(dx, dz) <= 1.5;
        g.set(gx, y, gz, isAsh ? pal.slateLight(gx, y, gz) : pal.slateDark(gx, y, gz), 'ash_ember');
      }
    }
  }
  // Three incense sticks with glowing ember tips (`emissive_glow`)
  for (const dx of [-1, 0, 1]) {
    g.set(ix + dx, 22, iz, pal.cedarWarm(ix + dx, 22, iz), 'timber_cedar');
    g.set(ix + dx, 23, iz, pal.flameAmber(ix + dx, 23, iz), 'emissive_glow');
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    slateDark: paint('ashlar', 0x4b545c),
    slateSeam: paint('ashlar', 0x5c6670),
    slateMain: paint('ashlar', 0x737e87),
    slateLight: paint('ashlar', 0x919ca6),

    mossDeep: paint('plaster', 0x366335),
    mossBright: paint('plaster', 0x578f48),

    cedarDark: paint('timber', 0x4d321d),
    cedarMain: paint('timber', 0x734c2c),
    cedarWarm: paint('timber', 0x8f623c),
    plaqueCrimson: paint('plaster', 0x9e2422),

    tileMain: paint('tile', 0x596066),
    tileLight: paint('tile', 0x747d85),
    tileRidge: paint('tile', 0x464c52),

    idolShadow: paint('ashlar', 0x87837a),
    idolStone: paint('ashlar', 0xb0aba0),
    idolLight: paint('ashlar', 0xcfc9bc),

    terraDark: paint('plaster', 0x82442a),
    terraMain: paint('plaster', 0xb36442),
    appleRed: paint('plaster', 0xc92c26),
    pearGold: paint('plaster', 0xe6b83c),

    bronzeMain: paint('metal', 0x8f6c3b),
    bronzeBright: paint('metal', 0xcfa355),

    lanternGlass: paint('glaze', 0xf5dfa6),
    flameAmber: paint('glaze', 0xff9421),
    flameWhiteGold: paint('glaze', 0xfff2ad),
  };

  // 1. Mountain bluestone stepped base & pedestal grounded at gy = 0
  buildBluestonePedestal(g, pal);

  // 2. Cedar timber shrine pavilion, grey-tile rain roof & bronze eave bells
  buildTimberShrineAndGreyTileRoof(g, pal);

  // 3. Road-guardian stone idol & coarse terracotta fruit offering plate
  buildGuardianIdolAndFruitPlate(g, pal);

  // 4. Ever-burning bronze traveler's lantern & stone incense burner
  buildEverBurningLanternAndIncense(g, pal);

  const handle = finish(id, g, { ...ctx, lodLevel, lod: lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts,
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.kineticParts = kineticParts;
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.56, y: 0, z: -0.504 }),
  max: Object.freeze({ x: 0.56, y: 1.736, z: 0.504 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 2,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'prop_relic_shrine',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '遮雨祈福龛',
  nameEn: 'Roadside Rain-Sheltered Blessing Shrine',
  lore: '山道青石台座上立着飞檐灰瓦杉木小神龛，前檐悬一对锻铜风铃，龛内供奉披红护路石雕与盛满鲜果的粗陶盘，龛前点着为夜行旅人引路的暖光铜架长明灯。',
  category: 'relic',
  domain: 'roads_bridges_and_waystations',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'shrine', 'roadside', 'lantern', 'waystation', 'blessing']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'relic',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 4,
    maxVertices: 48000,
    declaredVertices: 32000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['timber_cedar', 'metallic_forged', 'translucent_crystal', 'emissive_glow']),
    instanced: true,
    voxelSizeMeters: VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads']),
  }),
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
