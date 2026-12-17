/**
 * @file src/content/packs/cultures/kingdom_greyharbor_south/p5d_spiced_black_rum_pewter_flagon.js
 * Session 5 Phase 5 (Wave P5F03 / Seat neon02) standalone Culinary V3.2 module:
 * `c3_gh_dish_spiced_black_rum_pewter_flagon` (pack_c3_culture_greyharbor_south).
 *
 * Sculpted Greyharbor Forged-Pewter Spiced Black Rum Flagon & Cup Set
 * (`船锚锡壶陈酿香料黑朗姆酒` / `Anchor-Crested Pewter Flagon of Aged Spiced Black Rum`):
 * - Weathered ship-timber serving tray with brass corner studs grounded flush at y = 0
 *   (`matte_voxel`, `metallic_forged`).
 * - Thick-walled octagonal-bellied forged pewter flagon with pouring spout, S-curve
 *   handle, hinged domed lid with brass thumb-lift and finial, and a proud relief
 *   burnished-brass anchor crest medallion on the front facet (`metallic_forged`).
 * - Matching octagonal pewter rum cup brimming with deep amber-mahogany aged spiced
 *   black rum (`translucent_crystal`) garnished with a cinnamon quill and roasted
 *   orange peel curl (`matte_voxel`).
 * - Harbor-slate glazed ceramic spice saucer (`glazed_ceramic`) and tray corner
 *   holding whole nutmeg pods, star anise, and juicy fresh lime wedges
 *   (`matte_voxel`, `translucent_crystal`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c3_gh_dish_spiced_black_rum_pewter_flagon';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c3_culture_greyharbor_south';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 62;
const GRID_H = 42;
const GRID_D = 46;

const FLAGON_X = 20;
const FLAGON_Z = 22;
const CUP_X = 44;
const CUP_Z = 17;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '船锚锡壶陈酿香料黑朗姆酒',
  nameEn: 'Anchor-Crested Pewter Flagon of Aged Spiced Black Rum',
  category: 'small_prop',
  subCategory: 'culinary_beverage',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'warm', foodSurfaceY: 0.096 }),
  serving: Object.freeze({ portions: 2, style: 'pewter_flagon_tray_set' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['flagon', 'black_rum', 'pewter', 'anchor', 'greyharbor', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.33, 0.24, 0.21]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.33, 0.24, 0.21]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

function hash3(x, y, z) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function setSafe(g, x, y, z, col, mat) {
  if (x < 0 || x >= GRID_W || y < 0 || y >= GRID_H || z < 0 || z >= GRID_D) return;
  if (col != null && col !== 0) {
    g.set(x, y, z, col, mat);
  }
}

/**
 * Octagonal distance metric blended slightly with Euclidean radius for crisp
 * eight-sided pewter flagon facets.
 */
function octRadius(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  const oct = Math.max(ax, az, (ax + az) * 0.70710678);
  const euc = Math.hypot(dx, dz);
  return oct * 0.82 + euc * 0.18;
}

/**
 * Stamps the weathered ship-timber tavern tray grounded flush at gy = 0,
 * with plank seams, raised edge lip, and burnished brass corner studs.
 */
function buildShipTimberTray(g, pal) {
  const minX = 4;
  const maxX = 57;
  const minZ = 6;
  const maxZ = 39;

  for (let y = 0; y <= 2; y += 1) {
    const inset = y === 0 ? 1 : 0;
    for (let z = minZ + inset; z <= maxZ - inset; z += 1) {
      for (let x = minX + inset; x <= maxX - inset; x += 1) {
        const cornerDist =
          (x < minX + 5 && z < minZ + 5 ? Math.hypot(minX + 5 - x, minZ + 5 - z) : 0) ||
          (x > maxX - 5 && z < minZ + 5 ? Math.hypot(x - (maxX - 5), minZ + 5 - z) : 0) ||
          (x < minX + 5 && z > maxZ - 5 ? Math.hypot(minX + 5 - x, z - (maxZ - 5)) : 0) ||
          (x > maxX - 5 && z > maxZ - 5 ? Math.hypot(x - (maxX - 5), z - (maxZ - 5)) : 0);
        if (cornerDist > 5.0 - inset * 0.5) continue;

        const isBorder = x === minX || x === maxX || z === minZ || z === maxZ || cornerDist > 4.0;
        const isSeam = y === 2 && (z === 15 || z === 23 || z === 31);
        const col = y === 0 || isBorder || isSeam
          ? pal.trayDark(x, y, z)
          : (hash3(x >> 2, y, z) > 0.62 ? pal.trayWarm(x, y, z) : pal.trayBase(x, y, z));
        setSafe(g, x, y, z, col, 'matte_voxel');
      }
    }
  }

  // Subtle raised timber rim & brass corner rivets on y = 3
  for (let z = minZ; z <= maxZ; z += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const cornerDist =
        (x < minX + 5 && z < minZ + 5 ? Math.hypot(minX + 5 - x, minZ + 5 - z) : 0) ||
        (x > maxX - 5 && z < minZ + 5 ? Math.hypot(x - (maxX - 5), minZ + 5 - z) : 0) ||
        (x < minX + 5 && z > maxZ - 5 ? Math.hypot(minX + 5 - x, z - (maxZ - 5)) : 0) ||
        (x > maxX - 5 && z > maxZ - 5 ? Math.hypot(x - (maxX - 5), z - (maxZ - 5)) : 0);
      if (cornerDist > 5.0) continue;
      const isRim = x === minX || x === maxX || z === minZ || z === maxZ || cornerDist > 4.0;
      if (!isRim) continue;

      const isStud =
        (Math.abs(x - (minX + 2)) <= 1 && Math.abs(z - (minZ + 2)) <= 1) ||
        (Math.abs(x - (maxX - 2)) <= 1 && Math.abs(z - (minZ + 2)) <= 1) ||
        (Math.abs(x - (minX + 2)) <= 1 && Math.abs(z - (maxZ - 2)) <= 1) ||
        (Math.abs(x - (maxX - 2)) <= 1 && Math.abs(z - (maxZ - 2)) <= 1);
      if (isStud) {
        setSafe(g, x, 3, z, pal.brassBright(x, 3, z), 'metallic_forged');
      } else {
        setSafe(g, x, 3, z, pal.trayDark(x, 3, z), 'matte_voxel');
      }
    }
  }
}

/**
 * Outer radius profile of the octagonal-bellied pewter flagon (gy = 3..31).
 */
function flagonRadiusAt(y) {
  if (y <= 4) return 8.8;
  if (y === 5) return 8.1;
  if (y === 6) return 7.5;
  if (y <= 15) {
    const t = (y - 6) / 9;
    return 7.5 + Math.sin(t * Math.PI * 0.55) * 2.1; // broad octagonal belly up to ~9.6
  }
  if (y <= 26) {
    const t = (y - 15) / 11;
    return 9.6 - t * 3.4; // tapered shoulder into neck (~6.2)
  }
  if (y <= 29) return 6.2 + (y - 26) * 0.25; // collared neck
  return 7.1 + (y - 29) * 0.35; // flared pouring rim
}

/**
 * Sculpts the octagonal forged-pewter spiced black rum flagon, raised brass
 * anchor crest medallion, pouring spout, S-curve handle, and hinged domed lid.
 */
function buildPewterFlagon(g, pal) {
  // 1. Footed octagonal pewter base, thick-walled body & dark rum interior (gy = 3..31)
  for (let y = 3; y <= 31; y += 1) {
    const rBase = flagonRadiusAt(y);
    const isBand = y === 4 || y === 15 || y === 27 || y === 31;
    const rOut = isBand ? rBase + 0.45 : rBase;
    const rIn = y <= 5 ? -1 : rBase - 1.7;
    const span = Math.ceil(rOut) + 1;

    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = octRadius(dx, dz);
        if (r > rOut) continue;
        const x = FLAGON_X + dx;
        const z = FLAGON_Z + dz;

        if (r >= rIn) {
          // Octagonal facet ridge highlight along the 8 vertices
          const ang = Math.atan2(dz, dx);
          const facetWave = Math.abs(Math.sin(ang * 4));
          const isFacetEdge = facetWave < 0.14 && r >= rOut - 0.9;
          let col;
          if (y === 15 || y === 27) {
            col = isFacetEdge ? pal.brassBright(x, y, z) : pal.brassAged(x, y, z);
          } else if (isFacetEdge || y === 31) {
            col = pal.pewterLight(x, y, z);
          } else if (y <= 5 || y === 26) {
            col = pal.pewterDark(x, y, z);
          } else {
            col = hash3(x, y, z) > 0.7 ? pal.pewterLight(x, y, z) : pal.pewterBase(x, y, z);
          }
          setSafe(g, x, y, z, col, 'metallic_forged');
        } else if (y <= 28) {
          // Deep spiced black rum stored inside the flagon
          const col = y >= 27 ? pal.rumAmber(x, y, z) : pal.rumDeep(x, y, z);
          setSafe(g, x, y, z, col, y >= 27 ? 'translucent_crystal' : 'matte_voxel');
        }
      }
    }
  }

  // 2. Sculpted pouring spout lip on -X rim (gy = 28..32)
  for (let y = 28; y <= 32; y += 1) {
    const ext = y - 27;
    const sx = FLAGON_X - Math.round(flagonRadiusAt(Math.min(y, 31))) - Math.min(ext, 3);
    const halfW = y >= 31 ? 1 : 2;
    for (let dz = -halfW; dz <= halfW; dz += 1) {
      const z = FLAGON_Z + dz;
      const isWall = Math.abs(dz) === halfW || y <= 29;
      if (isWall) {
        setSafe(g, sx, y, z, y >= 31 ? pal.pewterLight(sx, y, z) : pal.pewterBase(sx, y, z), 'metallic_forged');
        setSafe(g, sx + 1, y, z, pal.pewterBase(sx + 1, y, z), 'metallic_forged');
      }
    }
  }

  // 3. Proud burnished-brass anchor crest medallion on the front +Z facet (gy = 12..23)
  for (let y = 12; y <= 23; y += 1) {
    const rFront = Math.round(flagonRadiusAt(y));
    const az = FLAGON_Z + rFront + 1;
    // Subtle dark-pewter oval shield backing
    for (let dx = -3; dx <= 3; dx += 1) {
      const dist = Math.hypot(dx / 3.4, (y - 17.5) / 5.8);
      if (dist <= 1.0) {
        setSafe(g, FLAGON_X + dx, y, az - 1, pal.pewterDark(FLAGON_X + dx, y, az - 1), 'metallic_forged');
      }
    }
  }
  // Anchor relief pixels on front face (standing proud in burnished brass)
  const anchorPts = [
    // Top ring
    [0, 22], [-1, 21], [1, 21],
    // Vertical shank
    [0, 20], [0, 19], [0, 18], [0, 17], [0, 16], [0, 15], [0, 14], [0, 13],
    // Horizontal stock bar
    [-2, 19], [-1, 19], [1, 19], [2, 19],
    // Curved flukes & arrow tips
    [-1, 13], [1, 13], [-2, 14], [2, 14], [-3, 15], [3, 15], [-3, 16], [3, 16],
  ];
  for (const [dx, y] of anchorPts) {
    const rFront = Math.round(flagonRadiusAt(y));
    const x = FLAGON_X + dx;
    const z = FLAGON_Z + rFront + 1;
    const col = (dx === 0 || y >= 21 || Math.abs(dx) === 3)
      ? pal.brassBright(x, y, z)
      : pal.brassAged(x, y, z);
    setSafe(g, x, y, z, col, 'metallic_forged');
  }

  // 4. S-curve forged pewter handle on +X side (gy = 9..30)
  for (let y = 9; y <= 30; y += 1) {
    const t = (y - 9) / 21;
    const archOut = Math.sin(t * Math.PI) * 5.2 + Math.sin(t * Math.PI * 2) * 0.7;
    const rWall = flagonRadiusAt(y);
    const hx = Math.round(FLAGON_X + rWall + archOut);
    const connectX = (y <= 11 || y >= 28) ? Math.round(FLAGON_X + rWall - 0.5) : hx - 1;
    for (let x = connectX; x <= hx; x += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        const z = FLAGON_Z + dz;
        const col = dz === 0 ? pal.pewterLight(x, y, z) : pal.pewterDark(x, y, z);
        setSafe(g, x, y, z, col, 'metallic_forged');
      }
    }
  }

  // 5. Hinged domed octagonal pewter lid with brass hinge knuckle, thumb-lift & finial (gy = 32..38)
  for (let y = 32; y <= 36; y += 1) {
    const rLid = y === 32 ? 7.6 : (y === 33 ? 6.8 : (y === 34 ? 5.6 : (y === 35 ? 4.0 : 2.2)));
    const span = Math.ceil(rLid) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        if (octRadius(dx, dz) > rLid) continue;
        const x = FLAGON_X + dx;
        const z = FLAGON_Z + dz;
        const col = y === 32
          ? pal.brassAged(x, y, z)
          : (y >= 35 ? pal.pewterLight(x, y, z) : pal.pewterBase(x, y, z));
        setSafe(g, x, y, z, col, 'metallic_forged');
      }
    }
  }
  // Turned brass finial knob atop lid (gy = 37..39)
  for (let y = 37; y <= 39; y += 1) {
    const rFin = y === 38 ? 1.5 : 0.9;
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (Math.hypot(dx, dz) > rFin) continue;
        const x = FLAGON_X + dx;
        const z = FLAGON_Z + dz;
        setSafe(g, x, y, z, y === 39 ? pal.brassBright(x, y, z) : pal.brassAged(x, y, z), 'metallic_forged');
      }
    }
  }
  // Brass hinge knuckle & thumb-lift billet on +X rim (gy = 31..35)
  for (let y = 31; y <= 35; y += 1) {
    const bx = FLAGON_X + 8 + Math.max(0, y - 32);
    for (let dz = -1; dz <= 1; dz += 1) {
      setSafe(g, bx, y, FLAGON_Z + dz, y >= 34 ? pal.brassBright(bx, y, FLAGON_Z + dz) : pal.brassAged(bx, y, FLAGON_Z + dz), 'metallic_forged');
    }
  }
}

/**
 * Sculpts the matching octagonal pewter rum cup filled with deep amber-mahogany
 * spiced black rum, garnished with a cinnamon quill and roasted orange peel curl.
 */
function buildPewterRumCup(g, pal) {
  const rumTopY = 16;

  // 1. Stepped pewter foot and flared octagonal cup body (gy = 3..18)
  for (let y = 3; y <= 18; y += 1) {
    let rOut;
    if (y === 3) rOut = 5.4;
    else if (y === 4) rOut = 4.6;
    else if (y === 5) rOut = 4.2;
    else rOut = 4.4 + ((y - 6) / 12) * 2.1;

    const rIn = y <= 5 ? -1 : rOut - 1.35;
    const span = Math.ceil(rOut) + 1;

    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = octRadius(dx, dz);
        if (r > rOut) continue;
        const x = CUP_X + dx;
        const z = CUP_Z + dz;

        if (r >= rIn) {
          let col;
          if (y === 11 || y === 18) {
            col = pal.brassBright(x, y, z);
          } else if (y <= 5) {
            col = pal.pewterDark(x, y, z);
          } else {
            col = hash3(x, y, z) > 0.65 ? pal.pewterLight(x, y, z) : pal.pewterBase(x, y, z);
          }
          setSafe(g, x, y, z, col, 'metallic_forged');
        } else if (y <= rumTopY) {
          // Deep amber-mahogany spiced black rum liquid surface
          const h = hash3(x, y, z);
          if (y >= rumTopY - 1) {
            const col = h > 0.72 ? pal.rumHighlight(x, y, z) : pal.rumAmber(x, y, z);
            setSafe(g, x, y, z, col, 'translucent_crystal');
          } else {
            setSafe(g, x, y, z, pal.rumDeep(x, y, z), 'matte_voxel');
          }
        }
      }
    }
  }

  // 2. Cinnamon quill leaning obliquely out of the spiced rum cup (gy = 15..22)
  for (let s = 0; s <= 7; s += 1) {
    const cx = CUP_X + 1 + Math.round(s * 0.55);
    const cy = 15 + s;
    const cz = CUP_Z - 1 - Math.round(s * 0.3);
    setSafe(g, cx, cy, cz, pal.cinnamonBark(cx, cy, cz), 'matte_voxel');
    setSafe(g, cx + 1, cy, cz, pal.cinnamonDark(cx + 1, cy, cz), 'matte_voxel');
  }

  // 3. Roasted orange peel curl perched on the front cup rim (gy = 16..19)
  const peelPts = [
    [-2, 16, 4], [-1, 17, 5], [0, 18, 5], [1, 19, 5], [2, 18, 5], [2, 17, 6],
  ];
  for (const [dx, y, dz] of peelPts) {
    const x = CUP_X + dx;
    const z = CUP_Z + dz;
    setSafe(g, x, y, z, y >= 18 ? pal.orangePeelBright(x, y, z) : pal.orangePeelChar(x, y, z), 'matte_voxel');
  }
}

/**
 * Sculpts the harbor-slate glazed ceramic spice saucer holding whole nutmeg pods,
 * star anise florets, cinnamon quill, and two juicy fresh lime wedges on the tray.
 */
function buildSpiceSaucerAndLimeWedges(g, pal) {
  const sx = 43;
  const sz = 31;

  // 1. Small harbor-blue glazed ceramic spice saucer (gy = 3..5)
  for (let y = 3; y <= 5; y += 1) {
    const rOut = y === 3 ? 4.8 : (y === 4 ? 5.6 : 6.0);
    const rIn = y === 3 ? -1 : rOut - 1.25;
    const span = Math.ceil(rOut) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        const x = sx + dx;
        const z = sz + dz;
        const col = y === 5
          ? pal.saucerRim(x, y, z)
          : (y === 3 ? pal.saucerDark(x, y, z) : pal.saucerGlaze(x, y, z));
        setSafe(g, x, y, z, col, 'glazed_ceramic');
      }
    }
  }

  // 2. Two whole nutmeg pods nestled inside the spice saucer (gy = 4..7)
  const nutmegs = [
    { cx: sx - 2, cy: 5, cz: sz - 1, rx: 1.9, ry: 1.5, rz: 1.4 },
    { cx: sx + 2, cy: 5, cz: sz + 1, rx: 1.8, ry: 1.4, rz: 1.5 },
  ];
  for (const n of nutmegs) {
    for (let dy = -1; dy <= 2; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          const d = Math.hypot(dx / n.rx, dy / n.ry, dz / n.rz);
          if (d > 1.0) continue;
          const x = n.cx + dx;
          const y = n.cy + dy;
          const z = n.cz + dz;
          const col = (dx === 1 && dy >= 0) ? pal.nutmegMarbled(x, y, z) : pal.nutmegShell(x, y, z);
          setSafe(g, x, y, z, col, 'matte_voxel');
        }
      }
    }
  }

  // 3. Star anise floret resting in the saucer front (gy = 4..5)
  const ax = sx;
  const az = sz + 2;
  const starPts = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
  for (const [dx, dz] of starPts) {
    setSafe(g, ax + dx, 5, az + dz, pal.cinnamonDark(ax + dx, 5, az + dz), 'matte_voxel');
  }

  // 4. Two fresh juicy lime wedges resting on the wooden tray beside the saucer (gy = 3..6)
  const wedges = [
    { ox: 33, oz: 32, flip: 1 },
    { ox: 35, oz: 26, flip: -1 },
  ];
  for (const w of wedges) {
    for (let dx = -3; dx <= 3; dx += 1) {
      for (let dy = 0; dy <= 3; dy += 1) {
        const arc = Math.hypot(dx / 3.4, (dy - 0.2) / 3.1);
        if (arc > 1.05) continue;
        for (let dz = 0; dz <= 2; dz += 1) {
          const x = w.ox + dx;
          const y = 3 + dy;
          const z = w.oz + dz * w.flip;
          if (arc > 0.82 || dy === 0) {
            // Deep emerald lime rind
            setSafe(g, x, y, z, pal.limeRind(x, y, z), 'matte_voxel');
          } else if (arc > 0.68) {
            // Pale pith ring
            setSafe(g, x, y, z, pal.limePith(x, y, z), 'matte_voxel');
          } else {
            // Glossy translucent lime flesh segments
            setSafe(g, x, y, z, pal.limePulp(x, y, z), 'translucent_crystal');
          }
        }
      }
    }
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
    trayBase: paint('timber', 0x5c3c24),
    trayWarm: paint('timber', 0x734d30),
    trayDark: paint('timber', 0x3b2414),

    pewterBase: paint('metal', 0x707882),
    pewterLight: paint('metal', 0x9aa3ad),
    pewterDark: paint('metal', 0x454c54),

    brassBright: paint('metal', 0xdca73e),
    brassAged: paint('metal', 0x9e7122),

    rumDeep: paint('glaze', 0x381208),
    rumAmber: paint('glaze', 0x7a250b),
    rumHighlight: paint('glaze', 0xb84a16),

    saucerGlaze: paint('glaze', 0x3c5263),
    saucerDark: paint('glaze', 0x263540),
    saucerRim: paint('glaze', 0x6f8799),

    nutmegShell: paint('timber', 0x6b4328),
    nutmegMarbled: paint('plaster', 0xc9a377),
    cinnamonBark: paint('timber', 0x8a4822),
    cinnamonDark: paint('timber', 0x4d2510),
    orangePeelBright: paint('plaster', 0xd96c1e),
    orangePeelChar: paint('timber', 0x70300d),

    limeRind: paint('plaster', 0x2a6b24),
    limePith: paint('plaster', 0xdce8b5),
    limePulp: paint('glaze', 0x8cc92e),
  };

  // 1. Weathered ship-timber serving tray grounded flush at gy = 0
  buildShipTimberTray(g, pal);

  // 2. Octagonal forged-pewter flagon with brass anchor relief & hinged domed lid
  buildPewterFlagon(g, pal);

  // 3. Matching pewter rum cup with aged spiced black rum, cinnamon & orange peel
  buildPewterRumCup(g, pal);

  // 4. Harbor-slate glazed ceramic spice saucer with nutmeg, star anise & lime wedges
  buildSpiceSaucerAndLimeWedges(g, pal);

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
  min: Object.freeze({ x: -0.162, y: 0, z: -0.102 }),
  max: Object.freeze({ x: 0.162, y: 0.24, z: 0.102 }),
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
    tag: 'prop_tableware',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '船锚锡壶陈酿香料黑朗姆酒',
  nameEn: 'Anchor-Crested Pewter Flagon of Aged Spiced Black Rum',
  lore: '自由港水手出航前必饮的甘蔗黑蜜陈酿朗姆酒，盛装于浮雕黄铜船锚纹章的厚壁八角锡酒壶中，配同套锡杯、肉桂棒、八角、肉豆蔻与青柠角木托盘温热饮用。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'tableware', 'flagon', 'black_rum', 'pewter', 'greyharbor']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'small_prop',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 4,
    maxVertices: 40000,
    declaredVertices: 24000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'metallic_forged', 'translucent_crystal', 'glazed_ceramic']),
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
