/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/p5r_sty_ocean_safe_voyage_plaque.js
 * Session 5 Phase 5 (Wave P5F21 / Seat neon02) standalone Part R relic module:
 * `c11_sty_ocean_safe_voyage_plaque` (`pack_c11_living_world_story_props_and_clues`).
 *
 * Driftwood Sea-Glass Safe-Voyage Talisman (远洋祈福牌):
 * - Dark sea-weathered harbour plank resting board strictly grounded flush at y = 0
 *   (`matte_voxel`) with recessed plank seam (`g.clear()`), dried sea-salt crust flecks,
 *   and forged-bronze corner nails (`metallic_forged`).
 * - Salt-bleached pale driftwood talisman plaque resting at a gentle display tilt on a
 *   driftwood wedge, featuring weathered scalloped grain edges, a through-bored hanging
 *   eyelet (`g.clear()`) lined with a patinated bronze grommet (`metallic_forged`), and
 *   columns of carved family safe-voyage prayer inscriptions backed in dark umber.
 * - Upper-center forged-bronze four-prong bezel setting (`metallic_forged`) clasping a
 *   domed translucent ocean-blue sea-glass bead (`translucent_crystal`) illuminated from
 *   within by a soft aquamarine core (`emissive_glow`).
 * - Pure solid micro-voxel storm-worn crimson braided cord (`matte_voxel`) knotted
 *   through the top eyelet, snapped by wind and waves with splayed frayed fiber tips,
 *   a clear rupture gap, and a detached tail segment threaded with a bronze charm bead.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_sty_ocean_safe_voyage_plaque';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_living_world_story_props_and_clues';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 20;
const GRID_D = 42;

const PCX = 23;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '远洋祈福牌',
  nameEn: 'Driftwood Sea-Glass Safe-Voyage Talisman',
  category: 'relic',
  subCategory: 'story_maritime_clue',
  voxelSizeMeters: VOXEL_SIZE,
  clueType: 'ocean_safe_voyage_talisman',
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'plaque_clue_inspect',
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
      id: 'voyage_seaglass_clue',
      kind: 'clue',
      socket: 'plaque_clue_inspect',
      at: Object.freeze([-0.03, 0.05, -0.02]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'family_prayer_inscription',
      kind: 'text',
      socket: 'plaque_clue_inspect',
      at: Object.freeze([-0.03, 0.04, 0.04]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function hash3(x, y, z) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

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

/**
 * Returns the top surface Y of the gently tilted driftwood plaque at a given Z.
 * Higher at the crown (z = 8, y ~ 9) and lower at the foot (z = 34, y ~ 5).
 */
function plaqueBaseY(z) {
  const t = Math.max(0, Math.min(1, (34 - z) / 26));
  return Math.round(2 + t * 3.6);
}

/**
 * Builds the dark sea-weathered harbour plank resting base strictly flush at y = 0,
 * with a carved plank seam, sea-salt frost deposits, and bronze corner nails.
 */
function buildHarbourPlankBase(g, pal) {
  const xMin = 3;
  const xMax = 54;
  const zMin = 4;
  const zMax = 37;

  for (let y = 0; y <= 1; y += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      for (let z = zMin; z <= zMax; z += 1) {
        const corner = Math.min(x - xMin, xMax - x) + Math.min(z - zMin, zMax - z);
        if (corner < 2) continue;

        const isEdge = x === xMin || x === xMax || z === zMin || z === zMax || corner === 2;
        const h = hash3(x, y, z);
        let painter = y === 0 ? pal.plankDark : pal.plankMid;
        if (y === 1 && isEdge) painter = pal.plankEdge;
        else if (y === 1 && h > 0.91) painter = pal.saltCrust;
        else if (y === 1 && h < 0.16) painter = pal.plankDark;

        setSafe(g, x, y, z, painter(x, y, z), 'matte_voxel');
      }
    }
  }

  // Carved horizontal plank seam groove along z = 20 on top layer via g.clear()
  for (let x = xMin + 2; x <= xMax - 2; x += 1) {
    if (x % 9 !== 0) {
      clearSafe(g, x, 1, 20);
    }
  }

  // Four aged bronze plank nails at the corners
  const nails = [
    [xMin + 2, zMin + 2],
    [xMax - 2, zMin + 2],
    [xMin + 2, zMax - 2],
    [xMax - 2, zMax - 2],
  ];
  for (const [nx, nz] of nails) {
    setSafe(g, nx, 1, nz, pal.bronzeAged(nx, 1, nz), 'metallic_forged');
    setSafe(g, nx, 2, nz, pal.bronzeMid(nx, 2, nz), 'metallic_forged');
  }

  // Small weathered driftwood support wedge beneath the upper end of the plaque
  for (let x = PCX - 7; x <= PCX + 7; x += 1) {
    for (let z = 10; z <= 16; z += 1) {
      const topY = plaqueBaseY(z) - 1;
      for (let y = 2; y <= topY; y += 1) {
        setSafe(g, x, y, z, pal.driftShadow(x, y, z), 'matte_voxel');
      }
    }
  }
}

/**
 * Sculpts the salt-bleached driftwood safe-voyage plaque, its through-bored
 * hanging eyelet with forged-bronze grommet, the four-prong bronze bezel holding
 * the translucent ocean-blue sea-glass bead with inner aquamarine glow, and
 * carved columns of family safe-voyage prayers.
 */
function buildDriftwoodPlaqueAndJewel(g, pal) {
  const eyeZ = 11;
  const gemZ = 18;

  // 1. Salt-bleached driftwood plaque body (z = 8..34)
  for (let z = 8; z <= 34; z += 1) {
    let halfW;
    if (z <= 12) {
      halfW = 4.6 + (z - 8) * 1.45; // tapered rounded crown
    } else if (z <= 29) {
      const wave = Math.sin(z * 0.55) * 0.55;
      halfW = 10.2 + wave; // organic weathered driftwood sides
    } else {
      halfW = 10.2 - (z - 29) * 0.85; // slightly eroded lower foot
    }

    const baseY = plaqueBaseY(z);
    const thick = 3; // y = baseY .. baseY + 3

    for (let dx = -12; dx <= 12; dx += 1) {
      const adx = Math.abs(dx);
      if (adx > halfW) continue;

      const x = PCX + dx;
      const isRim = adx > halfW - 1.35 || z <= 9 || z >= 33;

      for (let dy = 0; dy <= thick; dy += 1) {
        const y = baseY + dy;
        const h = hash3(x, y, z);

        let painter;
        if (dy === 0) {
          painter = pal.driftShadow;
        } else if (dy === thick) {
          if (isRim) {
            painter = h > 0.55 ? pal.saltCrust : pal.driftPale;
          } else if (h > 0.82) {
            painter = pal.saltCrust;
          } else if (h < 0.22) {
            painter = pal.driftGrain;
          } else {
            painter = pal.driftBleached;
          }
        } else {
          painter = isRim ? pal.driftMid : pal.driftCore;
        }
        setSafe(g, x, y, z, painter(x, y, z), 'matte_voxel');
      }
    }
  }

  // Subtle weathered drift-cracks along the outer left & right margins via g.clear()
  const notchMarks = [
    [PCX - 10, 15],
    [PCX + 10, 24],
    [PCX - 9, 28],
    [PCX + 8, 32],
  ];
  for (const [nx, nz] of notchMarks) {
    const by = plaqueBaseY(nz);
    clearSafe(g, nx, by + 3, nz);
    clearSafe(g, nx, by + 2, nz);
  }

  // 2. Through-bored hanging eyelet at (PCX, eyeZ) via g.clear() + bronze grommet
  const eyeBaseY = plaqueBaseY(eyeZ);
  for (let dx = -2; dx <= 2; dx += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      const r = Math.hypot(dx, dz);
      const x = PCX + dx;
      const z = eyeZ + dz;
      const by = plaqueBaseY(z);
      if (r <= 1.25) {
        for (let y = by; y <= by + 4; y += 1) {
          clearSafe(g, x, y, z);
        }
      } else if (r <= 2.35) {
        const p = r > 1.85 ? pal.bronzeAged : pal.bronzeBright;
        setSafe(g, x, by + 3, z, p(x, by + 3, z), 'metallic_forged');
        setSafe(g, x, by + 4, z, pal.bronzeMid(x, by + 4, z), 'metallic_forged');
      }
    }
  }

  // 3. Forged-bronze bezel setting + ocean-blue sea-glass cabochon with inner glow
  const gemTopY = plaqueBaseY(gemZ) + 3;

  // Hollow bezel socket slightly into top of plaque via g.clear()
  for (let dx = -3; dx <= 3; dx += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      if (Math.hypot(dx, dz) <= 2.9) {
        clearSafe(g, PCX + dx, gemTopY, gemZ + dz);
      }
    }
  }

  // Bronze bezel collar & 4 cardinal claw prongs
  for (let dx = -5; dx <= 5; dx += 1) {
    for (let dz = -5; dz <= 5; dz += 1) {
      const r = Math.hypot(dx, dz);
      if (r < 2.9 || r > 4.4) continue;
      const x = PCX + dx;
      const z = gemZ + dz;
      const by = plaqueBaseY(z) + 3;

      const isVerdigris = hash3(x, by, z) > 0.78;
      const pRing = isVerdigris ? pal.bronzePatina : (r > 3.7 ? pal.bronzeAged : pal.bronzeBright);
      setSafe(g, x, by, z, pRing(x, by, z), 'metallic_forged');
      if (r <= 3.9) {
        setSafe(g, x, by + 1, z, pal.bronzeMid(x, by + 1, z), 'metallic_forged');
      }
    }
  }

  // Four raised bronze claw prongs gripping the sea-glass dome
  const claws = [
    [PCX - 3, gemZ],
    [PCX + 3, gemZ],
    [PCX, gemZ - 3],
    [PCX, gemZ + 3],
  ];
  for (const [cx, cz] of claws) {
    const by = plaqueBaseY(cz) + 3;
    setSafe(g, cx, by + 1, cz, pal.bronzeBright(cx, by + 1, cz), 'metallic_forged');
    setSafe(g, cx, by + 2, cz, pal.bronzeGold(cx, by + 2, cz), 'metallic_forged');
  }

  // Inner aquamarine bioluminescent core (`emissive_glow`) nested inside the bead
  for (let dx = -1; dx <= 1; dx += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      if (Math.abs(dx) + Math.abs(dz) > 1) continue;
      const x = PCX + dx;
      const z = gemZ + dz;
      const pGlow = dx === 0 && dz === 0 ? pal.aquaGlowCore : pal.aquaGlowSoft;
      setSafe(g, x, gemTopY + 1, z, pGlow(x, gemTopY + 1, z), 'emissive_glow');
    }
  }
  setSafe(g, PCX, gemTopY + 2, gemZ, pal.aquaGlowCore(PCX, gemTopY + 2, gemZ), 'emissive_glow');

  // Outer domed translucent ocean-blue sea-glass bead (`translucent_crystal`)
  for (let dx = -3; dx <= 3; dx += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 3.05) continue;
      const x = PCX + dx;
      const z = gemZ + dz;

      // Base crystal ring around the glowing core
      if (Math.abs(dx) + Math.abs(dz) > 1) {
        setSafe(g, x, gemTopY + 1, z, pal.seaGlassDeep(x, gemTopY + 1, z), 'translucent_crystal');
      }
      if (r <= 2.55 && !(dx === 0 && dz === 0)) {
        setSafe(g, x, gemTopY + 2, z, pal.seaGlassMid(x, gemTopY + 2, z), 'translucent_crystal');
      }
      if (r <= 1.65) {
        setSafe(g, x, gemTopY + 3, z, pal.seaGlassBright(x, gemTopY + 3, z), 'translucent_crystal');
      }
    }
  }

  // 4. Carved family safe-voyage prayer inscriptions across the lower plaque face (z = 24..31)
  // Four neat vertical glyph columns carved into the top layer (y = by + 3) via g.clear()
  // with deep charred-umber ink backing at y = by + 2 for high readability.
  const glyphCols = [PCX - 6, PCX - 2, PCX + 2, PCX + 6];
  for (let ci = 0; ci < glyphCols.length; ci += 1) {
    const gx = glyphCols[ci];
    for (let gz = 24; gz <= 30; gz += 1) {
      const by = plaqueBaseY(gz);
      const strokeHash = (ci * 7 + gz * 3) % 5;
      if (strokeHash === 0) continue; // natural character spacing

      // Carve vertical micro-stroke groove & darken its recessed floor
      clearSafe(g, gx, by + 3, gz);
      setSafe(g, gx, by + 2, gz, pal.carveUmber(gx, by + 2, gz), 'matte_voxel');

      // Occasional horizontal radical tick
      if (strokeHash === 2 || strokeHash === 4) {
        const side = strokeHash === 2 ? -1 : 1;
        setSafe(g, gx + side, by + 3, gz, pal.carveInk(gx + side, by + 3, gz), 'matte_voxel');
      }
    }
  }

  // Delicate carved ocean-wave border line near the bottom hem (z = 32)
  for (let dx = -7; dx <= 7; dx += 1) {
    const x = PCX + dx;
    const wz = 32 + (Math.abs(dx) % 3 === 1 ? -1 : 0);
    const by = plaqueBaseY(wz);
    setSafe(g, x, by + 3, wz, pal.carveUmber(x, by + 3, wz), 'matte_voxel');
  }
}

/**
 * Sculpts the pure solid micro-voxel storm-worn crimson braided cord knotted
 * through the top eyelet, frayed and snapped by wind and waves, with a clear
 * rupture gap and a detached tail threaded with a weathered bronze bead.
 */
function buildSnappedCrimsonCord(g, pal) {
  function stampCordNode(x, y, z, thick, faded) {
    const pMain = faded ? pal.cordFaded : pal.cordCrimson;
    const pHighlight = faded ? pal.cordFray : pal.cordBright;
    setSafe(g, x, y, z, pMain(x, y, z), 'matte_voxel');
    if (thick) {
      setSafe(g, x, y + 1, z, pHighlight(x, y + 1, z), 'matte_voxel');
      setSafe(g, x + 1, y, z, pal.cordDark(x + 1, y, z), 'matte_voxel');
    }
  }

  function traceCordPath(pts, thick, fadeTail) {
    for (let i = 0; i < pts.length - 1; i += 1) {
      const [x0, y0, z0] = pts[i];
      const [x1, y1, z1] = pts[i + 1];
      const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2));
      for (let s = 0; s <= steps; s += 1) {
        const t = s / steps;
        const x = Math.round(x0 + (x1 - x0) * t);
        const y = Math.round(y0 + (y1 - y0) * t);
        const z = Math.round(z0 + (z1 - z0) * t);
        const isFaded = fadeTail && i >= pts.length - 2 && t > 0.35;
        const isThick = thick && !(fadeTail && i === pts.length - 2 && t > 0.6);
        stampCordNode(x, y, z, isThick, isFaded);
      }
    }
  }

  // 1. Plump double-overhand knot sitting right at the top eyelet (PCX, z = 9..11)
  const knotY = plaqueBaseY(10) + 3;
  for (let dx = -1; dx <= 1; dx += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      const p = (dx + dz) % 2 === 0 ? pal.cordBright : pal.cordCrimson;
      setSafe(g, PCX + dx, knotY, 9 + dz, p(PCX + dx, knotY, 9 + dz), 'matte_voxel');
      if (Math.abs(dx) + Math.abs(dz) <= 1) {
        setSafe(g, PCX + dx, knotY + 1, 9 + dz, pal.cordBright(PCX + dx, knotY + 1, 9 + dz), 'matte_voxel');
      }
    }
  }
  // Cord loop threading through the pierced eyelet hole
  setSafe(g, PCX, plaqueBaseY(11) + 2, 11, pal.cordDark(PCX, plaqueBaseY(11) + 2, 11), 'matte_voxel');
  setSafe(g, PCX, plaqueBaseY(11) + 3, 10, pal.cordCrimson(PCX, plaqueBaseY(11) + 3, 10), 'matte_voxel');

  // 2. Left storm-worn cord strand curving down to the left edge with frayed tip
  traceCordPath([
    [PCX - 2, knotY - 1, 9],
    [16, 4, 8],
    [10, 2, 11],
    [7, 2, 17],
    [7, 2, 24],
    [9, 2, 29],
  ], true, true);

  // Splayed frayed fiber wisps at the left worn break
  setSafe(g, 8, 2, 31, pal.cordFray(8, 2, 31), 'matte_voxel');
  setSafe(g, 10, 2, 31, pal.cordFaded(10, 2, 31), 'matte_voxel');
  setSafe(g, 11, 2, 30, pal.cordFray(11, 2, 30), 'matte_voxel');

  // 3. Right cord strand sweeping out toward the right until violently snapped
  traceCordPath([
    [PCX + 2, knotY - 1, 9],
    [30, 4, 8],
    [36, 2, 9],
    [41, 2, 13],
    [43, 2, 17],
  ], true, true);

  // Frayed broken fiber tips at the upper side of the snap
  setSafe(g, 42, 2, 18, pal.cordFray(42, 2, 18), 'matte_voxel');
  setSafe(g, 44, 2, 18, pal.cordFaded(44, 2, 18), 'matte_voxel');

  // Explicit 3-voxel rupture gap via g.clear()
  for (let gx = 42; gx <= 46; gx += 1) {
    for (let gz = 19; gz <= 21; gz += 1) {
      clearSafe(g, gx, 2, gz);
      clearSafe(g, gx, 3, gz);
    }
  }

  // 4. Detached lower broken crimson cord tail with weathered bronze charm bead
  traceCordPath([
    [45, 2, 23],
    [48, 2, 27],
    [46, 2, 32],
    [40, 2, 34],
    [35, 2, 33],
  ], true, true);

  // Frayed fiber wisps at both ends of the detached cord tail
  setSafe(g, 44, 2, 22, pal.cordFray(44, 2, 22), 'matte_voxel');
  setSafe(g, 46, 2, 22, pal.cordFaded(46, 2, 22), 'matte_voxel');
  setSafe(g, 33, 2, 32, pal.cordFray(33, 2, 32), 'matte_voxel');
  setSafe(g, 34, 2, 34, pal.cordFaded(34, 2, 34), 'matte_voxel');

  // Small weathered forged-bronze talisman bead threaded onto the detached cord tail at (48, 2..3, 27)
  for (let dx = -1; dx <= 1; dx += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      if (Math.abs(dx) === 1 && Math.abs(dz) === 1) continue;
      setSafe(g, 48 + dx, 2, 27 + dz, pal.bronzeMid(48 + dx, 2, 27 + dz), 'metallic_forged');
      setSafe(g, 48 + dx, 3, 27 + dz, pal.bronzeBright(48 + dx, 3, 27 + dz), 'metallic_forged');
    }
  }

  // Sea-smoothed pale shore pebble & dried sea-salt cluster on the right plank corner
  const pebble = [
    [49, 2, 11],
    [50, 2, 11],
    [50, 2, 12],
    [49, 2, 12],
    [50, 3, 11],
  ];
  for (const [px, py, pz] of pebble) {
    setSafe(g, px, py, pz, pal.saltCrust(px, py, pz), 'matte_voxel');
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
    plankDark: paint('timber', 0x2a2523),
    plankMid: paint('timber', 0x3b3430),
    plankEdge: paint('timber', 0x4b433d),

    driftShadow: paint('timber', 0x7d766b),
    driftCore: paint('timber', 0xa69e90),
    driftMid: paint('timber', 0xb8b0a2),
    driftGrain: paint('timber', 0x92897c),
    driftBleached: paint('timber', 0xd2cbc0),
    driftPale: paint('timber', 0xe0dad0),
    saltCrust: paint('plaster', 0xeeece4),

    carveUmber: paint('plaster', 0x3d332a),
    carveInk: paint('plaster', 0x56483b),

    bronzeAged: paint('metal', 0x6e542a),
    bronzeMid: paint('metal', 0x9c7838),
    bronzeBright: paint('metal', 0xc29848),
    bronzeGold: paint('metal', 0xdcb45c),
    bronzePatina: paint('metal', 0x4f7a6b),

    seaGlassDeep: paint('glaze', 0x1e8eb8),
    seaGlassMid: paint('glaze', 0x38b6dc),
    seaGlassBright: paint('glaze', 0x8ce2f8),

    aquaGlowCore: paint('glaze', 0x7ef6ff),
    aquaGlowSoft: paint('glaze', 0x2cd4f0),

    cordDark: paint('silk', 0x6e1a20),
    cordCrimson: paint('silk', 0xa3262e),
    cordBright: paint('silk', 0xc43a42),
    cordFaded: paint('silk', 0xc46b68),
    cordFray: paint('silk', 0xd9a698),
  };

  buildHarbourPlankBase(g, pal);
  buildDriftwoodPlaqueAndJewel(g, pal);
  buildSnappedCrimsonCord(g, pal);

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
  min: Object.freeze({ x: -0.156, y: 0, z: -0.102 }),
  max: Object.freeze({ x: 0.156, y: 0.084, z: 0.102 }),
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
  name: '远洋祈福牌',
  nameEn: 'Driftwood Sea-Glass Safe-Voyage Talisman',
  lore: '经海盐反复漂白的浮木祈福牌，上端铜托镶着一枚内蕴微光的透亮海蓝琉璃珠，牌面密密阴刻着全家祈愿平安返航的细字与海浪纹，系于顶孔的红绳已因风浪磨损断裂。',
  category: 'relic',
  domain: 'living_world_story_props_and_clues',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'story_clue', 'driftwood', 'sea_glass', 'talisman', 'maritime']),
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
    declaredVertices: 18000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'metallic_forged', 'translucent_crystal', 'emissive_glow']),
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
