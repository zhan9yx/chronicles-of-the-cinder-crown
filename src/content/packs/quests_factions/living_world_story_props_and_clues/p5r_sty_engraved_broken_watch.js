/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/p5r_sty_engraved_broken_watch.js
 * Session 5 Phase 5 (Wave P5F20 / Seat neon02) standalone Part R relic module:
 * `c11_sty_engraved_broken_watch` (`pack_c11_living_world_story_props_and_clues`).
 *
 * Engraved Cracked Silver Pocket Watch (刻名断怀表):
 * - Low-profile chamfered dark-walnut evidence tray with deep-burgundy felt inlay
 *   grounded strictly flush at y = 0 (`matte_voxel`) and four forged-brass corner
 *   pins (`metallic_forged`).
 * - Octagonal sterling-silver hunter-case pocket watch (`metallic_forged`) frozen
 *   at midnight (12:00), with both blued-steel hands aligned strictly to XII on an
 *   antique ivory enamel dial (`matte_voxel`).
 * - Hinged octagonal silver inner lid propped open along the 9-o'clock barrel hinge,
 *   bearing engraved calligraphic wedding-blessing strokes and twin intertwined rings
 *   on its brushed silver inner plaque (`metallic_forged` + `matte_voxel`).
 * - Domed watch glass (`translucent_crystal`) sculpted with a jagged diagonal crack
 *   and shattered lower-right opening carved via `g.clear()`, exposing the sunken
 *   forged-brass gear train (`metallic_forged`) with a single rare crimson garnet
 *   sand grain (`emissive_glow`) wedged tightly between meshing cog teeth, plus
 *   fallen crystal splinters beside the case.
 * - Fluted 12-o'clock winding crown, twisted silver bow, and violently snapped
 *   silver curb chain (`metallic_forged`) with frayed broken links, a clear rupture
 *   gap, detached T-bar fob tail, and scattered sheared link fragments.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_sty_engraved_broken_watch';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_living_world_story_props_and_clues';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 60;
const GRID_H = 28;
const GRID_D = 42;

const WCX = 24;
const WCZ = 22;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '刻名断怀表',
  nameEn: 'Engraved Cracked Silver Pocket Watch',
  category: 'relic',
  subCategory: 'story_crime_clue',
  voxelSizeMeters: VOXEL_SIZE,
  clueType: 'engraved_broken_pocket_watch',
  stoppedTime: '00:00',
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'watch_clue_inspect',
      kind: 'inspect_clue',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.42 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.24 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.48 }),
        yawRad: 0,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'watch_garnet_clue',
      kind: 'clue',
      socket: 'watch_clue_inspect',
      at: Object.freeze([-0.02, 0.04, 0.02]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'lid_wedding_inscription',
      kind: 'text',
      socket: 'watch_clue_inspect',
      at: Object.freeze([-0.10, 0.09, 0.01]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function setSafe(g, x, y, z, col, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= GRID_W || iy < 0 || iy >= GRID_H || iz < 0 || iz >= GRID_D) return;
  if (col != null && col !== 0) {
    g.set(ix, iy, iz, col, mat);
  }
}

function clearSafe(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= GRID_W || iy < 0 || iy >= GRID_H || iz < 0 || iz >= GRID_D) return;
  g.clear(ix, iy, iz);
}

function octDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.70710678);
}

/**
 * Builds the slender chamfered dark-walnut & deep-burgundy felt resting tray
 * grounded strictly flush at y = 0, with forged-brass corner studs.
 */
function buildEvidenceTray(g, pal) {
  const xMin = 3;
  const xMax = 56;
  const zMin = 3;
  const zMax = 38;

  for (let y = 0; y <= 2; y += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      for (let z = zMin; z <= zMax; z += 1) {
        const cornerDist = Math.min(x - xMin, xMax - x) + Math.min(z - zMin, zMax - z);
        if (cornerDist < 2) continue;

        const isBorder = x <= xMin + 1 || x >= xMax - 1 || z <= zMin + 1 || z >= zMax - 1 || cornerDist <= 3;

        if (y === 0) {
          setSafe(g, x, y, z, pal.walnutDark(x, y, z), 'timber_walnut');
        } else if (y === 1) {
          const col = isBorder ? pal.walnutMid(x, y, z) : pal.walnutDark(x, y, z);
          setSafe(g, x, y, z, col, 'timber_walnut');
        } else if (isBorder) {
          setSafe(g, x, y, z, pal.walnutWarm(x, y, z), 'timber_walnut');
        } else {
          setSafe(g, x, y, z, pal.feltBurgundy(x, y, z), 'cloth_velvet');
        }
      }
    }
  }

  // Four forged-brass corner pins on the walnut frame rim
  const pins = [
    [xMin + 2, zMin + 2],
    [xMax - 2, zMin + 2],
    [xMin + 2, zMax - 2],
    [xMax - 2, zMax - 2],
  ];
  for (const [px, pz] of pins) {
    setSafe(g, px, 2, pz, pal.brassMid(px, 2, pz), 'metallic_forged');
  }
}

/**
 * Sculpts the octagonal sterling-silver pocket watch case, recessed movement
 * cavity (`g.clear()`), antique ivory enamel dial with XII ticks, exposed
 * interlocking brass gears, rare crimson garnet sand grain wedged in the teeth,
 * midnight-frozen hands, and cracked domed watch crystal.
 */
function buildPocketWatchBody(g, pal) {
  // 1. Solid octagonal silver case shell (y = 3..8)
  for (let y = 3; y <= 8; y += 1) {
    let rOut = 11.4;
    if (y === 3) rOut = 10.2;
    else if (y === 8) rOut = 10.9;

    for (let dx = -12; dx <= 12; dx += 1) {
      for (let dz = -12; dz <= 12; dz += 1) {
        const od = octDist(dx, dz);
        if (od > rOut) continue;

        const x = WCX + dx;
        const z = WCZ + dz;
        const isEdge = od > rOut - 1.3;
        const painter = y === 8
          ? pal.silverBright
          : isEdge
            ? pal.silverMid
            : pal.silverDark;
        setSafe(g, x, y, z, painter(x, y, z), 'metallic_forged');
      }
    }
  }

  // 2. Hollow interior watch movement chamber via g.clear()
  for (let y = 5; y <= 8; y += 1) {
    for (let dx = -10; dx <= 10; dx += 1) {
      for (let dz = -10; dz <= 10; dz += 1) {
        if (octDist(dx, dz) <= 9.1) {
          clearSafe(g, WCX + dx, y, WCZ + dz);
        }
      }
    }
  }

  // 3. Dark brass/gunmetal movement baseplate at y = 4 inside the chamber
  for (let dx = -9; dx <= 9; dx += 1) {
    for (let dz = -9; dz <= 9; dz += 1) {
      if (octDist(dx, dz) <= 8.8) {
        const x = WCX + dx;
        const z = WCZ + dz;
        setSafe(g, x, 4, z, pal.brassDark(x, 4, z), 'metallic_forged');
      }
    }
  }

  // 4. Exposed interlocking forged-brass gears in the lower-right & center cavity (y = 5..6)
  for (let dx = -8; dx <= 8; dx += 1) {
    for (let dz = -8; dz <= 8; dz += 1) {
      if (octDist(dx, dz) > 8.6) continue;
      const x = WCX + dx;
      const z = WCZ + dz;

      // Primary brass cogwheel at (WCX + 3.6, WCZ + 2.4)
      const g1x = dx - 3.6;
      const g1z = dz - 2.4;
      const r1 = Math.hypot(g1x, g1z);
      const a1 = Math.atan2(g1z, g1x);
      const tooth1 = Math.cos(a1 * 10) > 0.15 ? 0.55 : 0;
      if (r1 <= 3.3 + tooth1 && (r1 <= 1.2 || r1 >= 2.2)) {
        const p5 = r1 <= 1.2 ? pal.silverMid : pal.brassBright;
        setSafe(g, x, 5, z, p5(x, 5, z), 'metallic_forged');
        if (r1 <= 3.1 + tooth1 * 0.7 && (r1 <= 1.0 || r1 >= 2.4)) {
          setSafe(g, x, 6, z, pal.brassGold(x, 6, z), 'metallic_forged');
        }
      }

      // Secondary meshing copper-brass escapement wheel at (WCX - 1.4, WCZ + 4.4)
      const g2x = dx + 1.4;
      const g2z = dz - 4.4;
      const r2 = Math.hypot(g2x, g2z);
      const a2 = Math.atan2(g2z, g2x);
      const tooth2 = Math.cos(a2 * 8) > 0.1 ? 0.48 : 0;
      if (r2 <= 2.3 + tooth2) {
        const p5 = r2 <= 0.9 ? pal.silverBright : pal.copperBrass;
        setSafe(g, x, 5, z, p5(x, 5, z), 'metallic_forged');
        if (r2 <= 2.1 + tooth2 * 0.6) {
          setSafe(g, x, 6, z, pal.copperWarm(x, 6, z), 'metallic_forged');
        }
      }

      // Upper-right regulator wheel
      const g3x = dx - 4.8;
      const g3z = dz + 3.0;
      const r3 = Math.hypot(g3x, g3z);
      if (r3 <= 2.1) {
        setSafe(g, x, 5, z, pal.brassMid(x, 5, z), 'metallic_forged');
      }
    }
  }

  // Slender brass movement bridge bar spanning the gear recess at y = 6
  for (let dx = 1; dx <= 6; dx += 1) {
    setSafe(g, WCX + dx, 6, WCZ - 1, pal.brassWarm(WCX + dx, 6, WCZ - 1), 'metallic_forged');
  }

  // 5. Antique ivory enamel dial face (y = 6), broken away over the lower-right gear sector
  for (let dx = -8; dx <= 8; dx += 1) {
    for (let dz = -8; dz <= 8; dz += 1) {
      const od = octDist(dx, dz);
      if (od > 8.6) continue;

      const inBrokenSector = (dx >= -2 && dz >= 0 && dx * 0.8 + dz * 0.9 >= 1.2)
        || (dx >= 1 && dz >= -2 && dx + dz >= 0.5);
      if (inBrokenSector) continue;

      const x = WCX + dx;
      const z = WCZ + dz;
      const isOuterRing = od >= 7.1 && od <= 8.2;
      const angle = Math.atan2(dz, dx);
      const sectorIdx = Math.round(((angle + Math.PI) / (Math.PI / 6))) % 12;
      const sectorErr = Math.abs(Math.sin(angle * 6));

      let painter = pal.enamelIvory;
      if (isOuterRing && sectorErr < 0.22) {
        painter = pal.inkCharcoal;
      } else if (dx >= -1 && dx <= 1 && dz <= -6 && dz >= -8) {
        painter = pal.inkCharcoal;
      } else if (od >= 8.2) {
        painter = pal.enamelCream;
      } else if (sectorIdx % 3 === 0 && od >= 6.4 && od <= 7.0 && sectorErr < 0.16) {
        painter = pal.inkSepia;
      }
      setSafe(g, x, 6, z, painter(x, 6, z), 'glazed_ceramic');
    }
  }

  // 6. Rare crimson garnet sand grain wedged tightly in the meshing gear teeth seam
  const garnetVoxels = [
    [WCX + 1, 6, WCZ + 3, pal.garnetCore],
    [WCX + 1, 7, WCZ + 3, pal.garnetBright],
    [WCX + 2, 6, WCZ + 4, pal.garnetDeep],
  ];
  for (const [gx, gy, gz, gPainter] of garnetVoxels) {
    setSafe(g, gx, gy, gz, gPainter(gx, gy, gz), 'emissive_glow');
  }

  // 7. Blued-steel watch hands frozen strictly at midnight (12:00)
  setSafe(g, WCX, 7, WCZ, pal.brassGold(WCX, 7, WCZ), 'metallic_forged');
  for (let dz = -1; dz >= -7; dz -= 1) {
    setSafe(g, WCX, 7, WCZ + dz, pal.bluedSteel(WCX, 7, WCZ + dz), 'metallic_forged');
  }
  setSafe(g, WCX - 1, 7, WCZ - 4, pal.bluedSteel(WCX - 1, 7, WCZ - 4), 'metallic_forged');
  setSafe(g, WCX + 1, 7, WCZ - 4, pal.bluedSteel(WCX + 1, 7, WCZ - 4), 'metallic_forged');

  // 8. Cracked domed watch crystal (`translucent_crystal`) over y = 8..9
  for (let dx = -9; dx <= 9; dx += 1) {
    for (let dz = -9; dz <= 9; dz += 1) {
      const od = octDist(dx, dz);
      if (od > 9.1) continue;

      const x = WCX + dx;
      const z = WCZ + dz;
      const domeY = od <= 5.2 ? 9 : 8;
      const painter = domeY === 9 ? pal.glassHighlight : pal.glassTint;
      setSafe(g, x, domeY, z, painter(x, domeY, z), 'translucent_crystal');
    }
  }

  // Carve the jagged diagonal crack & shattered lower-right missing wedge via g.clear()
  for (let dx = -9; dx <= 9; dx += 1) {
    for (let dz = -9; dz <= 9; dz += 1) {
      const od = octDist(dx, dz);
      if (od > 9.1) continue;
      const x = WCX + dx;
      const z = WCZ + dz;

      const jag = Math.round(Math.sin(dx * 0.9) * 0.9);
      const onCrack = Math.abs(dz - (-dx * 0.65 + jag)) <= 0.65 && dx >= -7 && dx <= 3;

      const inShatteredHole = (dx >= -2 && dz >= -1 && dx * 0.85 + dz * 0.9 >= 0.4)
        || (dx >= 1 && dz >= -3 && dx + dz >= 0);

      if (onCrack || inShatteredHole) {
        clearSafe(g, x, 8, z);
        clearSafe(g, x, 9, z);
      }
    }
  }

  // Fallen crystal splinters resting on the burgundy felt tray beside the watch
  const shards = [
    [WCX + 13, 3, WCZ + 7],
    [WCX + 14, 3, WCZ + 7],
    [WCX + 13, 3, WCZ + 8],
    [WCX + 9, 3, WCZ + 12],
    [WCX + 10, 3, WCZ + 12],
  ];
  for (const [sx, sy, sz] of shards) {
    setSafe(g, sx, sy, sz, pal.glassHighlight(sx, sy, sz), 'translucent_crystal');
  }
}

/**
 * Builds the 9-o'clock silver barrel hinge and the propped-open octagonal silver
 * inner lid bearing an engraved wedding inscription and twin intertwined rings.
 */
function buildEngravedOpenLid(g, pal) {
  const hingeX = WCX - 11;

  // Barrel hinge along left flank (9 o'clock)
  for (let dz = -3; dz <= 3; dz += 1) {
    for (let y = 6; y <= 8; y += 1) {
      const painter = Math.abs(dz) === 2 ? pal.silverDark : pal.silverBright;
      setSafe(g, hingeX, y, WCZ + dz, painter(hingeX, y, WCZ + dz), 'metallic_forged');
    }
  }

  // Open octagonal silver lid rising at ~68 deg from the hinge
  const cosA = Math.cos((68 * Math.PI) / 180);
  const sinA = Math.sin((68 * Math.PI) / 180);

  for (let u = 0; u <= 20; u += 1) {
    const lu = u - 10;
    for (let lv = -10; lv <= 10; lv += 1) {
      const od = octDist(lu, lv);
      if (od > 10.6) continue;

      const ix = Math.round(hingeX - 0.5 - u * cosA);
      const iy = Math.round(7.5 + u * sinA);
      const iz = WCZ + lv;
      const isRim = od > 8.6;

      // Outer silver shell backing (-X)
      const outerPainter = isRim ? pal.silverBright : pal.silverMid;
      setSafe(g, ix - 1, iy, iz, outerPainter(ix - 1, iy, iz), 'metallic_forged');

      // Core lid body
      const corePainter = isRim ? pal.silverBright : pal.silverInner;
      setSafe(g, ix, iy, iz, corePainter(ix, iy, iz), 'metallic_forged');

      // Raised octagonal rim lip facing inward (+X) or engraved wedding inscription
      if (isRim) {
        setSafe(g, ix + 1, iy, iz, pal.silverHighlight(ix + 1, iy, iz), 'metallic_forged');
      } else {
        const isLeftRing = Math.abs(Math.hypot(lu - 4.2, lv + 1.8) - 2.1) <= 0.55;
        const isRightRing = Math.abs(Math.hypot(lu - 4.2, lv - 1.8) - 2.1) <= 0.55;

        const scriptWave = Math.round(Math.sin(lv * 1.1) * 0.45);
        const onLine1 = Math.abs(lu - (0.5 + scriptWave)) <= 0.45 && Math.abs(lv) <= 6 && (lv + 12) % 4 !== 0;
        const onLine2 = Math.abs(lu - (-2.5 + scriptWave)) <= 0.45 && Math.abs(lv) <= 7 && (lv + 11) % 5 !== 0;
        const onLine3 = Math.abs(lu - (-5.2)) <= 0.45 && Math.abs(lv) <= 4;

        if (isLeftRing || isRightRing) {
          setSafe(g, ix + 1, iy, iz, pal.brassGold(ix + 1, iy, iz), 'metallic_forged');
        } else if (onLine1 || onLine2 || onLine3) {
          setSafe(g, ix + 1, iy, iz, pal.engraveOxide(ix + 1, iy, iz), 'stone_slate');
        }
      }
    }
  }

  // Silver thumb-catch tab at the top edge of the open lid
  const tipX = Math.round(hingeX - 0.5 - 21 * cosA);
  const tipY = Math.round(7.5 + 21 * sinA);
  for (let dz = -1; dz <= 1; dz += 1) {
    setSafe(g, tipX, tipY, WCZ + dz, pal.silverHighlight(tipX, tipY, WCZ + dz), 'metallic_forged');
  }
}

/**
 * Builds the 12-o'clock fluted winding crown, violently twisted silver bow ring,
 * and snapped silver curb chain with frayed rupture gap, detached T-bar fob tail,
 * and scattered sheared link fragments.
 */
function buildCrownAndSnappedChain(g, pal) {
  // 1. Pendant neck & fluted winding crown at 12 o'clock
  for (let y = 5; y <= 7; y += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      setSafe(g, WCX + dx, y, WCZ - 12, pal.silverMid(WCX + dx, y, WCZ - 12), 'metallic_forged');
    }
  }
  for (let dy = -1; dy <= 1; dy += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      if (Math.abs(dx) === 2 && Math.abs(dy) === 1) continue;
      const x = WCX + dx;
      const y = 6 + dy;
      const painter = (dx + dy) % 2 === 0 ? pal.silverHighlight : pal.silverDark;
      setSafe(g, x, y, WCZ - 13, painter(x, y, WCZ - 13), 'metallic_forged');
      setSafe(g, x, y, WCZ - 14, painter(x, y, WCZ - 14), 'metallic_forged');
    }
  }

  // 2. Bent oval silver bow ring pulled sharply toward +X
  const bowPts = [
    [WCX - 2, 6, WCZ - 14],
    [WCX - 2, 6, WCZ - 15],
    [WCX - 1, 6, WCZ - 16],
    [WCX, 6, WCZ - 16],
    [WCX + 1, 6, WCZ - 16],
    [WCX + 2, 6, WCZ - 15],
    [WCX + 3, 5, WCZ - 15],
    [WCX + 3, 5, WCZ - 14],
    [WCX + 2, 5, WCZ - 13],
  ];
  for (const [bx, by, bz] of bowPts) {
    setSafe(g, bx, by, bz, pal.silverBright(bx, by, bz), 'metallic_forged');
  }

  function stampChainLink(cx, y, cz, horiz, broken) {
    if (horiz) {
      for (let dx = -1; dx <= 1; dx += 1) {
        for (let dz = -1; dz <= 1; dz += 1) {
          if (dx === 0 && dz === 0) continue;
          if (broken && dx === 1 && dz === 1) continue;
          setSafe(g, cx + dx, y, cz + dz, pal.silverMid(cx + dx, y, cz + dz), 'metallic_forged');
        }
      }
      clearSafe(g, cx, y, cz);
    } else {
      for (let dx = -1; dx <= 1; dx += 1) {
        setSafe(g, cx + dx, y, cz, pal.silverBright(cx + dx, y, cz), 'metallic_forged');
        if (dx !== 0 || !broken) {
          setSafe(g, cx + dx, y + 1, cz, pal.silverHighlight(cx + dx, y + 1, cz), 'metallic_forged');
        }
      }
    }
  }

  // 3. Upper chain segment attached to the bent bow, arcing rightward to the rupture point
  const upperChain = [
    [28, 4, 8, true, false],
    [31, 3, 8, false, false],
    [34, 3, 9, true, false],
    [37, 3, 10, false, false],
    [40, 3, 11, true, false],
    [43, 3, 13, false, false],
    [45, 3, 15, true, false],
    [46, 3, 18, false, true],
  ];
  for (const [lx, ly, lz, horiz, broken] of upperChain) {
    stampChainLink(lx, ly, lz, horiz, broken);
  }

  // Clear rupture gap explicitly
  for (let gx = 45; gx <= 48; gx += 1) {
    for (let gz = 20; gz <= 21; gz += 1) {
      clearSafe(g, gx, 3, gz);
      clearSafe(g, gx, 4, gz);
    }
  }

  // 4. Detached lower chain tail after the violent tear, curving back to T-bar fob
  const lowerChain = [
    [47, 3, 23, true, true],
    [46, 3, 26, false, false],
    [44, 3, 29, true, false],
    [41, 3, 31, false, false],
    [38, 3, 32, true, false],
  ];
  for (const [lx, ly, lz, horiz, broken] of lowerChain) {
    stampChainLink(lx, ly, lz, horiz, broken);
  }

  // Silver T-bar fob clasp at the chain tail
  for (let dz = -2; dz <= 2; dz += 1) {
    const painter = Math.abs(dz) === 2 ? pal.silverHighlight : pal.silverBright;
    setSafe(g, 34, 3, 32 + dz, painter(34, 3, 32 + dz), 'metallic_forged');
    if (Math.abs(dz) <= 1) {
      setSafe(g, 34, 4, 32 + dz, pal.silverHighlight(34, 4, 32 + dz), 'metallic_forged');
    }
  }
  setSafe(g, 35, 3, 32, pal.silverMid(35, 3, 32), 'metallic_forged');
  setSafe(g, 36, 3, 32, pal.silverMid(36, 3, 32), 'metallic_forged');

  // Brass-centered octagonal silver fob charm
  for (let dx = -1; dx <= 1; dx += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      const painter = dx === 0 && dz === 0 ? pal.brassGold : pal.silverMid;
      setSafe(g, 50 + dx, 3, 27 + dz, painter(50 + dx, 3, 27 + dz), 'metallic_forged');
    }
  }
  setSafe(g, 48, 3, 26, pal.silverBright(48, 3, 26), 'metallic_forged');

  // Sheared silver link fragments scattered beside the rupture gap
  const shearedFragments = [
    [51, 3, 19],
    [52, 3, 19],
    [52, 3, 20],
    [41, 3, 21],
    [42, 3, 22],
  ];
  for (const [fx, fy, fz] of shearedFragments) {
    setSafe(g, fx, fy, fz, pal.silverDark(fx, fy, fz), 'metallic_forged');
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
    walnutDark: paint('timber', 0x2d1d14),
    walnutMid: paint('timber', 0x422a1c),
    walnutWarm: paint('timber', 0x573824),
    feltBurgundy: paint('silk', 0x3b1720),

    silverDark: paint('metal', 0x7b828c),
    silverMid: paint('metal', 0xa6aeb8),
    silverInner: paint('metal', 0xbcc4ce),
    silverBright: paint('metal', 0xd0d7e0),
    silverHighlight: paint('metal', 0xe6ecf2),

    engraveOxide: paint('plaster', 0x2c3038),
    enamelIvory: paint('plaster', 0xebe2cc),
    enamelCream: paint('plaster', 0xd8ccb2),
    inkCharcoal: paint('plaster', 0x22262e),
    inkSepia: paint('plaster', 0x4e4338),

    bluedSteel: paint('metal', 0x263954),
    brassDark: paint('metal', 0x5e4621),
    brassMid: paint('metal', 0x9b7432),
    brassWarm: paint('metal', 0xb48a3c),
    brassBright: paint('metal', 0xcfa349),
    brassGold: paint('metal', 0xe2b859),
    copperBrass: paint('metal', 0xa86432),
    copperWarm: paint('metal', 0xc47b42),

    glassTint: paint('glaze', 0xa8d4e6),
    glassHighlight: paint('glaze', 0xd6eef8),

    garnetCore: paint('glaze', 0xe81e3a),
    garnetBright: paint('glaze', 0xff3b54),
    garnetDeep: paint('glaze', 0xa61026),
  };

  buildEvidenceTray(g, pal);
  buildPocketWatchBody(g, pal);
  buildEngravedOpenLid(g, pal);
  buildCrownAndSnappedChain(g, pal);

  const handle = finish(id, g, { ...ctx, lod: lodLevel, lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.kineticParts = [];
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.162, y: 0, z: -0.108 }),
  max: Object.freeze({ x: 0.162, y: 0.162, z: 0.108 }),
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
    tag: 'relic_clue',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '刻名断怀表',
  nameEn: 'Engraved Cracked Silver Pocket Watch',
  lore: '停在子夜十二点的八角银壳怀表，掀开的内盖上刻着新婚赠言与双环徽记，表链被蛮力扯断散落于托盘一侧，裂开的表镜下暴露出的黄铜齿轮缝间卡着一粒罕见的红石榴砂。',
  category: 'relic',
  domain: 'living_world_story_props_and_clues',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'story_clue', 'pocket_watch', 'silver', 'garnet_sand', 'broken_chain']),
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
    maxVertices: 45000,
    declaredVertices: 22000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['metallic_forged', 'stone_slate', 'translucent_crystal', 'glazed_ceramic', 'emissive_glow', 'timber_walnut', 'cloth_velvet']),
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
