/**
 * @file src/content/packs/buildings_civic/arcane_towers_and_observatories/arc_silver_spire_star_observatory.js
 * Silver Spire Star Observatory (`wildflower_meadow`, `silver_spire_academy`).
 *
 * Sculpted at VS = 0.05m (5.80m W x 7.40m H x 5.80m D -> 116 x 148 x 116 vox):
 * - Stepped octagonal white-limestone plinth terrace with mossy wildflower border & broad +Z steps
 * - Fluted white-limestone cylindrical astronomy tower with deep-indigo slate base skirt & cornice
 * - Glowing cerulean `emissive_rune` zodiac frieze belt encircling the upper drum
 * - Stone entry porch facing +Z with slate gable roof, brass lanterns & honest 22-vox (1.10m) doorway
 * - Corbelled observation balcony with wrought-iron & brass balustrade
 * - Split gilded-brass hemispherical dome with wide observing slit, interior mounting yoke &
 *   projecting brass spyglass telescope barrel angled skyward, crowned by brass armillary spire
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clamp,
  drawBeam6,
  drawLine6,
  finishArcaneHandle,
  hash2,
  octNorm,
  pinFootprintBounds,
} from './arcane_helpers.js';

export const entryId = 'arc_silver_spire_star_observatory';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'wildflower_meadow';
export const ATLAS_BELT_ID = 'windward_meadows';
export const POLITY_ID = 'silver_spire_academy';
export const DOOR_CLEAR_WIDTH_M = 1.1; // 22 voxels clear opening

export const MATERIAL_KEYS = Object.freeze([
  'ashlar',
  'stone',
  'tile',
  'brass',
  'iron',
  'timber',
  'glass',
  'glaze',
  'foliage',
  'emissive_rune',
]);

function buildGrid() {
  const dimX = 124;
  const dimY = 156;
  const dimZ = 124;
  const cx = 62;
  const cz = 62;

  // Target occupied bounds: 116 x 148 x 116 voxels = 5.80m W x 7.40m H x 5.80m D
  const xMin = 4;
  const xMax = 119;
  const zMin = 4;
  const zMax = 119;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const whiteLime = (x, y, z) => {
    const base = dressedBlockColor(x, y, z, {
      baseHex: 0xdcdad0,
      plane: 'xy',
      courseH: 6,
      blockW: 10,
      mortarHex: 0x8e909b,
      variation: 0.055,
      seed: 301,
    });
    const fluteWave = Math.sin(Math.atan2(z - cz, x - cx) * 12) * 0.04;
    const hShade = y < 24 ? 0.91 + (y / 24) * 0.09 : 1.0 + fluteWave;
    return shadeColorHex(base, hShade);
  };
  const whiteLimeXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xd5d3c8,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x848692,
    variation: 0.06,
    seed: 307,
  });
  const plinthStone = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x8a8f9b,
    plane: 'xy',
    courseH: 5,
    blockW: 10,
    mortarHex: 0x525763,
    variation: 0.07,
    seed: 311,
  });
  const indigoSlate = (x, y, z) => {
    const row = Math.floor(y / 2) + Math.floor(Math.hypot(x - cx, z - cz) / 2);
    const wave = Math.sin(x * 0.14 + z * 0.17) * 0.5 + 0.5;
    const tone = lerpColorHex(0x1b2342, 0x2d3b6b, wave * 0.65 + (row % 2) * 0.25);
    return shadeColorHex(tone, (row % 3 === 0) ? 0.88 : 1.04);
  };
  const gildedBrass = (x, y, z) => {
    const rib = Math.sin(Math.atan2(z - cz, x - cx) * 16 + y * 0.06) * 0.5 + 0.5;
    const glint = Math.sin(x * 0.18 + y * 0.24 - z * 0.18) * 0.5 + 0.5;
    return lerpColorHex(0x9b7a2c, 0xebd16f, rib * 0.45 + glint * 0.45 + 0.08);
  };
  const agedBrass = (x, y, z) => {
    const s = Math.sin(x * 0.2 + y * 0.18 + z * 0.2) * 0.5 + 0.5;
    return lerpColorHex(0x745d2a, 0xc9a84a, s * 0.72 + 0.18);
  };
  const darkIron = (x, y, z) => {
    const s = Math.sin(x * 0.25 + y * 0.2 + z * 0.25) * 0.5 + 0.5;
    return lerpColorHex(0x282d38, 0x454d5e, s * 0.7 + 0.15);
  };
  const oakDoor = paint('timber', 0x5c3e2a, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.07 });
  const zodiacGlow = (x, y, z) => {
    const p = Math.sin(x * 0.35 + y * 0.42 + z * 0.35) * 0.5 + 0.5;
    return p > 0.62 ? 0xc2f6ff : p > 0.25 ? 0x3dc4ff : 0x1a78db;
  };
  const starGlass = (x, y, z) => {
    const s = Math.sin(x * 0.22 + y * 0.19) * 0.5 + 0.5;
    return lerpColorHex(0x20355a, 0x5485bf, s * 0.7 + 0.2);
  };
  const ceramicFloor = (x, y, z) => {
    const r = Math.hypot(x - cx, z - cz);
    const ring = Math.floor(r) % 6 < 2;
    return ring ? 0x334770 : 0xebe6d6;
  };
  const meadowTurf = (x, y, z) => {
    const w = Math.sin(x * 0.19 + z * 0.17);
    if (hash2(x >> 1, z >> 1, 319) > 0.89 && y === 1) return 0xe6d26d;
    return w > 0.3 ? 0x5e9444 : w > -0.35 ? 0x467633 : 0x335a24;
  };

  // ---------------------------------------------------------------------------
  // 1. Stepped Octagonal Limestone Terrace & Meadow Border (y = 0..11)
  // ---------------------------------------------------------------------------
  const floorY = 11;
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const o = octNorm(dx, dz, 55.5);
      const isApronToe = (Math.abs(dx) >= 53 && Math.abs(dz) <= 13) || (Math.abs(dz) >= 53 && Math.abs(dx) <= 13);
      if (o > 1.045 && !isApronToe) continue;
      if (o > 0.91 && !(dz >= 40 && Math.abs(dx) <= 18)) {
        g.set(x, 0, z, meadowTurf(x, 0, z), 'foliage');
        g.set(x, 1, z, meadowTurf(x, 1, z), 'foliage');
      } else {
        g.set(x, 0, z, plinthStone(x, 0, z), 'stone');
        g.set(x, 1, z, plinthStone(x, 1, z), 'stone');
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, plinthStone, 'stone');

  // Lower plinth tier (y = 2..5) & upper terrace dais (y = 6..11)
  for (let z = cz - 48; z <= cz + 48; z += 1) {
    for (let x = cx - 48; x <= cx + 48; x += 1) {
      const o = octNorm(x - cx, z - cz, 45);
      if (o <= 1.0) {
        for (let y = 2; y <= 5; y += 1) {
          g.set(x, y, z, y === 5 || o > 0.92 ? whiteLimeXZ(x, y, z) : plinthStone(x, y, z), y === 5 || o > 0.92 ? 'ashlar' : 'stone');
        }
      }
      if (o <= 0.88) {
        for (let y = 6; y <= floorY; y += 1) {
          if (y === floorY) {
            const r = Math.hypot(x - cx, z - cz);
            if (r <= 24) {
              // Ceramic star-chart floor inlay inside vestibule
              const starLine = Math.abs(x - cx) <= 1 || Math.abs(z - cz) <= 1 || Math.abs(Math.abs(x - cx) - Math.abs(z - cz)) <= 1;
              if (starLine && r <= 20 && r >= 4) {
                g.set(x, y, z, agedBrass(x, y, z), 'brass');
              } else if (r < 4) {
                g.set(x, y, z, zodiacGlow(x, y, z), 'emissive_rune');
              } else {
                g.set(x, y, z, ceramicFloor(x, y, z), 'glaze');
              }
            } else {
              g.set(x, y, z, whiteLimeXZ(x, y, z), 'ashlar');
            }
          } else {
            g.set(x, y, z, o > 0.82 ? whiteLime(x, y, z) : plinthStone(x, y, z), o > 0.82 ? 'ashlar' : 'stone');
          }
        }
      }
    }
  }

  // Stepped white-limestone entry apron stair on +Z reaching zMax (119)
  g.box(cx - 18, 0, cz + 44, cx + 18, 3, zMax, whiteLimeXZ, 'ashlar');
  g.box(cx - 16, 4, cz + 40, cx + 16, 7, cz + 51, whiteLimeXZ, 'ashlar');
  g.box(cx - 15, 8, cz + 36, cx + 15, 11, cz + 47, whiteLimeXZ, 'ashlar');
  // Dwarf stair cheek walls with brass globe caps
  for (const side of [-1, 1]) {
    g.box(cx + side * 17 - 1, 2, cz + 44, cx + side * 17 + 1, 12, cz + 55, plinthStone, 'stone');
    g.box(cx + side * 17 - 2, 12, cz + 52, cx + side * 17 + 2, 15, cz + 56, whiteLime, 'ashlar');
    g.ellipsoid(cx + side * 17, 17, cz + 54, 1.8, 1.8, 1.8, agedBrass, 'brass');
  }

  // ---------------------------------------------------------------------------
  // 2. Fluted White-Limestone Tower Shaft & Indigo Slate Mouldings (y = 12..83)
  // ---------------------------------------------------------------------------
  for (let y = 12; y <= 83; y += 1) {
    const t = (y - 12) / 71;
    let outerR = 30.2 - t * 2.2;
    if (y <= 18) outerR += 2.2 * (1 - (y - 12) / 6); // Battered base skirt
    if (y >= 76) outerR += 2.6 * ((y - 76) / 7);     // Flared upper cornice
    const innerR = 23.0;
    for (let dz = -36; dz <= 36; dz += 1) {
      for (let dx = -36; dx <= 36; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > outerR + 3.0 || r < innerR) continue;
        const ang = Math.atan2(dz, dx);
        // 12 crisp classical limestone flutes / pilasters wrapping shaft
        const fluteCos = Math.cos(ang * 12);
        const pilasterBoost = (y > 19 && y < 65 && fluteCos > 0.72) ? 2.1 : 0;
        const localOuter = outerR + pilasterBoost;
        if (r > localOuter) continue;

        const px = cx + dx;
        const pz = cz + dz;
        // Indigo slate accent rings (base plinth cap, mid-belt course, cornice soffit)
        if (y === 18 || y === 19 || y === 44 || y === 45 || y === 64 || y === 65 || y >= 75) {
          const isBrassTrim = y === 45 || y === 64 || y === 75;
          g.set(px, y, pz, isBrassTrim ? agedBrass(px, y, pz) : indigoSlate(px, y, pz), isBrassTrim ? 'brass' : 'tile');
        } else if (y >= 66 && y <= 73 && r >= localOuter - 1.8) {
          // Glowing cerulean zodiac frieze band recessed slightly inside brass moldings!
          const seg = ((Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 24)) % 2 === 0);
          const glyphRow = ((y - 66) === 0 || (y - 66) === 7);
          const starDot = (y === 69 || y === 70) && Math.sin(ang * 24) > 0.1;
          const diagBar = Math.abs((y - 69.5) - Math.sin(ang * 12) * 2.2) < 0.95;
          if (glyphRow) {
            g.set(px, y, pz, gildedBrass(px, y, pz), 'brass');
          } else if (seg && (starDot || diagBar)) {
            g.set(px, y, pz, zodiacGlow(px, y, pz), 'emissive_rune');
          } else {
            g.set(px, y, pz, indigoSlate(px, y, pz), 'tile');
          }
        } else {
          const mat = (y < 16) ? 'stone' : 'ashlar';
          g.set(px, y, pz, y < 16 ? plinthStone(px, y, pz) : whiteLime(px, y, pz), mat);
        }
      }
    }
  }

  // Tall recessed Gothic lancet observatory windows on E (+X), W (-X), N (-Z) (lower & upper tiers)
  const windowAngles = [0, Math.PI, -Math.PI / 2]; // +X, -X, -Z (+Z has entry porch!)
  for (const ang of windowAngles) {
    const ux = Math.cos(ang);
    const uz = Math.sin(ang);
    const tx = -uz;
    const tz = ux;
    for (const [wy0, wy1] of [[24, 41], [49, 61]]) {
      const halfW = 4;
      for (let y = wy0; y <= wy1; y += 1) {
        const archT = y > wy1 - 4 ? (y - (wy1 - 4)) / 4 : 0;
        const wNow = Math.max(1, Math.round(halfW * Math.sqrt(Math.max(0, 1 - archT * archT))));
        for (let w = -wNow - 2; w <= wNow + 2; w += 1) {
          for (let d = 23; d <= 34; d += 1) {
            const px = Math.round(cx + ux * d + tx * w);
            const pz = Math.round(cz + uz * d + tz * w);
            if (!g.inBounds(px, y, pz)) continue;
            if (Math.abs(w) <= wNow && y < wy1 - 1) {
              // Deep reveal cavity; glass pane recessed at d = 25..26, brass mullion at d = 27
              if (d >= 27) {
                if (w === 0 && d === 27 && y >= wy0 + 1) {
                  g.set(px, y, pz, agedBrass(px, y, pz), 'brass');
                } else {
                  g.clear(px, y, pz);
                }
              } else if (d === 25 || d === 26) {
                g.set(px, y, pz, starGlass(px, y, pz), 'glass');
              } else if (d === 24 && (Math.abs(w) <= 1 || y === wy0 + 2 || y === wy1 - 4)) {
                g.set(px, y, pz, zodiacGlow(px, y, pz), 'emissive_rune');
              }
            } else if (d >= 29 && d <= 32 && Math.abs(w) === wNow + 1) {
              g.set(px, y, pz, agedBrass(px, y, pz), 'brass');
            }
          }
        }
      }
      // Dressed stone projecting sill at window base
      for (let w = -halfW - 3; w <= halfW + 3; w += 1) {
        for (let d = 26; d <= 33; d += 1) {
          g.set(Math.round(cx + ux * d + tx * w), wy0 - 1, Math.round(cz + uz * d + tz * w), whiteLimeXZ, 'ashlar');
          g.set(Math.round(cx + ux * d + tx * w), wy0, Math.round(cz + uz * d + tz * w), agedBrass, 'brass');
        }
      }
    }
  }

  // Upper +Z lancet star-window directly above porch gable roof (y = 54..62)
  for (let y = 54; y <= 62; y += 1) {
    const archT = y > 58 ? (y - 58) / 4 : 0;
    const wNow = Math.max(1, Math.round(4 * Math.sqrt(Math.max(0, 1 - archT * archT))));
    for (let dx = -wNow; dx <= wNow; dx += 1) {
      g.clearBox(cx + dx, y, cz + 27, cx + dx, y, cz + 35);
      g.set(cx + dx, y, cz + 25, starGlass(cx + dx, y, cz + 25), 'glass');
      g.set(cx + dx, y, cz + 26, starGlass(cx + dx, y, cz + 26), 'glass');
      if (dx === 0 && y < 61) g.set(cx, y, cz + 27, agedBrass, 'brass');
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Stone Entry Porch Facing +Z with Honest 22-Vox (1.10m) Doorway
  // ---------------------------------------------------------------------------
  const porchZ0 = cz + 22;
  const porchZ1 = cz + 44;
  // Side masonry cheeks framing wide honest 22-vox doorway (x = cx - 11 .. cx + 10 clear!)
  g.box(cx - 17, 12, porchZ0, cx - 12, 42, porchZ1, whiteLime, 'ashlar');
  g.box(cx + 11, 12, porchZ0, cx + 16, 42, porchZ1, whiteLime, 'ashlar');
  // Porch twin corner columns with brass bases/capitals
  for (const px of [cx - 16, cx + 15]) {
    g.box(px - 2, 12, porchZ1 - 2, px + 2, 15, porchZ1 + 2, plinthStone, 'stone');
    g.box(px - 1, 16, porchZ1 - 1, px + 1, 39, porchZ1 + 1, whiteLime, 'ashlar');
    g.box(px - 2, 39, porchZ1 - 2, px + 2, 41, porchZ1 + 2, agedBrass, 'brass');
  }
  // Arched portal lintel & carved keystone (leaving y = 12..39 completely unobstructed inside!)
  g.box(cx - 17, 40, porchZ0, cx + 16, 44, porchZ1 + 2, whiteLime, 'ashlar');
  g.box(cx - 18, 42, porchZ0, cx + 17, 43, porchZ1 + 3, agedBrass, 'brass');
  // Pitched indigo-slate porch gable roof with brass ridge beam
  for (let y = 44; y <= 53; y += 1) {
    const hw = Math.max(0, 19 - (y - 44) * 2);
    if (hw > 1) {
      g.box(cx - hw, y, porchZ0 - 2, cx + hw - 1, y, porchZ1 + 4, (y >= 44 && hw > 3) ? indigoSlate : agedBrass, (y >= 44 && hw > 3) ? 'tile' : 'brass');
      // Hollow triangular tympanum front wall recess slightly behind roof eaves
      if (hw > 4 && y <= 50) {
        g.box(cx - (hw - 3), y, porchZ1 - 1, cx + (hw - 4), y, porchZ1, whiteLime, 'ashlar');
      }
    }
  }
  g.box(cx - 1, 52, porchZ0 - 2, cx, 54, porchZ1 + 5, gildedBrass, 'brass');
  g.ellipsoid(cx - 0.5, 55, porchZ1 + 4, 1.5, 2.0, 1.5, gildedBrass, 'brass');
  // Subtle cerulean star medallion nestled inside porch tympanum gable
  g.box(cx - 2, 46, porchZ1, cx + 1, 48, porchZ1 + 1, agedBrass, 'brass');
  g.box(cx - 1, 46, porchZ1 + 1, cx, 48, porchZ1 + 1, zodiacGlow, 'emissive_rune');

  // Clear honest 22-vox wide (1.10m) x 28-vox tall portal cut cleanly through tower wall into lit vestibule!
  g.clearBox(cx - 11, 12, cz + 18, cx + 10, 38, porchZ1 + 6);
  // Subtle curved Gothic door arch spandrels inside top corners
  for (let i = 0; i < 6; i += 1) {
    g.box(cx - 11, 33 + i, cz + 25, cx - 11 + i, 38, cz + 31, whiteLime, 'ashlar');
    g.box(cx + 10 - i, 33 + i, cz + 25, cx + 10, 38, cz + 31, whiteLime, 'ashlar');
  }
  // Open oak double-door leaves swung neatly flush inward against porch side walls
  g.box(cx - 11, 12, cz + 28, cx - 10, 34, cz + 39, oakDoor, 'timber');
  g.box(cx + 9, 12, cz + 28, cx + 10, 34, cz + 39, oakDoor, 'timber');
  g.box(cx - 11, 20, cz + 29, cx - 10, 21, cz + 38, agedBrass, 'brass');
  g.box(cx + 9, 20, cz + 29, cx + 10, 21, cz + 38, agedBrass, 'brass');

  // Twin brass porch sconces with cerulean rune flame behind glass
  for (const sx of [cx - 15, cx + 15]) {
    const sz = porchZ1 + 4;
    g.box(sx - 1, 29, porchZ1, sx + 1, 30, sz, darkIron, 'iron');
    g.box(sx - 2, 24, sz - 2, sx + 2, 25, sz + 2, agedBrass, 'brass');
    g.box(sx - 2, 30, sz - 2, sx + 2, 31, sz + 2, agedBrass, 'brass');
    g.box(sx - 2, 26, sz - 2, sx + 2, 29, sz + 2, starGlass, 'glass');
    g.box(sx - 1, 26, sz - 1, sx + 1, 29, sz + 1, zodiacGlow, 'emissive_rune');
  }

  // Interior glowing star-map altar pedestal visible right through the open +Z doorway
  g.box(cx - 5, 12, cz - 5, cx + 5, 22, cz + 5, plinthStone, 'stone');
  g.box(cx - 6, 22, cz - 6, cx + 6, 24, cz + 6, whiteLimeXZ, 'ashlar');
  g.ellipsoid(cx, 28, cz, 3.2, 3.2, 3.2, zodiacGlow, 'emissive_rune');
  g.box(cx - 1, 24, cz - 1, cx + 1, 27, cz + 1, agedBrass, 'brass');

  // ---------------------------------------------------------------------------
  // 4. Observation Gallery Balcony & Corbels (y = 78..94)
  // ---------------------------------------------------------------------------
  const galleryY = 82;
  const galOuter = 36;
  for (let z = cz - 38; z <= cz + 38; z += 1) {
    for (let x = cx - 38; x <= cx + 38; x += 1) {
      const r = Math.hypot(x - cx, z - cz);
      if (r <= galOuter && r >= 18) {
        g.set(x, galleryY - 1, z, indigoSlate(x, galleryY - 1, z), 'tile');
        g.set(x, galleryY, z, whiteLimeXZ(x, galleryY, z), 'ashlar');
        g.set(x, galleryY + 1, z, whiteLimeXZ(x, galleryY + 1, z), 'ashlar');
      }
      // Solid interior upper observatory chamber floor supporting telescope mount!
      if (r <= 24) {
        g.set(x, galleryY, z, indigoSlate(x, galleryY, z), 'tile');
        g.set(x, galleryY + 1, z, ceramicFloor(x, galleryY + 1, z), 'glaze');
      }
      // Gallery parapet rim & brass cap rail (2-vox thick for crisp LOD1)
      if (r <= galOuter && r >= galOuter - 2.0) {
        g.set(x, galleryY + 2, z, whiteLime(x, galleryY + 2, z), 'ashlar');
        g.set(x, galleryY + 3, z, whiteLime(x, galleryY + 3, z), 'ashlar');
        g.set(x, galleryY + 10, z, agedBrass(x, galleryY + 10, z), 'brass');
        g.set(x, galleryY + 11, z, agedBrass(x, galleryY + 11, z), 'brass');
      }
    }
  }
  // 16 corbel stone brackets & wrought-iron balustrade stanchions around gallery
  for (let i = 0; i < 16; i += 1) {
    const ang = (i / 16) * Math.PI * 2;
    const ux = Math.cos(ang);
    const uz = Math.sin(ang);
    drawBeam6(g, cx + ux * 28, 74, cz + uz * 28, cx + ux * 34, 80, cz + uz * 34, whiteLime, 'ashlar', 1, 1, 1);
    const rx = Math.round(cx + ux * (galOuter - 1));
    const rz = Math.round(cz + uz * (galOuter - 1));
    g.box(rx - 1, galleryY + 4, rz - 1, rx + 1, galleryY + 10, rz + 1, i % 2 === 0 ? whiteLime : darkIron, i % 2 === 0 ? 'ashlar' : 'iron');
    if (i % 4 === 0) {
      g.ellipsoid(rx, galleryY + 13, rz, 1.5, 1.5, 1.5, gildedBrass, 'brass');
    }
  }

  // Rotating deep-indigo dome drum gear ring (y = 84..94, radius 29)
  for (let y = 84; y <= 94; y += 1) {
    for (let dz = -31; dz <= 31; dz += 1) {
      for (let dx = -31; dx <= 31; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > 29.5 || r < 24.5) continue;
        const ang = Math.atan2(dz, dx);
        const isGearTooth = (y >= 90 && y <= 92) && Math.cos(ang * 20) > 0.45 && r > 27.5;
        const isBrassRing = y === 89 || y === 93 || y === 94 || isGearTooth;
        g.set(cx + dx, y, cz + dz, isBrassRing ? gildedBrass(cx + dx, y, cz + dz) : indigoSlate(cx + dx, y, cz + dz), isBrassRing ? 'brass' : 'tile');
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 5. Split Gilded-Brass Dome, Observing Slit & Projecting Spyglass Telescope
  // ---------------------------------------------------------------------------
  const domeCenterY = 94;
  const domeR = 28.5;
  // Slit faces azimuth +Z rotated slightly +18 deg right so 3/4 view showcases spyglass gloriously!
  const slitAz = Math.PI * 0.5 - 0.30;
  const slitDirX = Math.cos(slitAz);
  const slitDirZ = Math.sin(slitAz);
  const slitPerpX = -slitDirZ;
  const slitPerpZ = slitDirX;

  for (let y = domeCenterY; y <= 125; y += 1) {
    const dy = y - domeCenterY;
    const shellR = Math.sqrt(Math.max(0, domeR * domeR - dy * dy));
    if (shellR < 2) continue;
    const rCeil = Math.ceil(shellR + 2);
    for (let dz = -rCeil; dz <= rCeil; dz += 1) {
      for (let dx = -rCeil; dx <= rCeil; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > shellR + 0.6 || r < shellR - 2.6) continue;
        const forwardProj = dx * slitDirX + dz * slitDirZ;
        const sideProj = Math.abs(dx * slitPerpX + dz * slitPerpZ);
        // Carve dramatic observing slit opening forward and overhead!
        if (forwardProj > -8 && sideProj < 8.5 && y >= domeCenterY + 2) continue;
        // Raised gilded brass rib guides bordering the open observing slit
        const isSlitRim = forwardProj > -10 && sideProj >= 8.5 && sideProj <= 11.2 && y >= domeCenterY + 2;
        const ang = Math.atan2(dz, dx);
        const isMeridianRib = Math.abs(Math.cos(ang * 8)) > 0.94;
        const isOuterBand = r >= shellR - 1.1;
        if (isSlitRim || isMeridianRib) {
          g.set(cx + dx, y, cz + dz, gildedBrass(cx + dx, y, cz + dz), 'brass');
        } else if (isOuterBand) {
          const isSlatePanel = (Math.floor(((ang + Math.PI) / (Math.PI / 4))) % 2 === 1) && dy > 4 && dy < 20 && r > shellR - 0.5;
          g.set(cx + dx, y, cz + dz, isSlatePanel ? indigoSlate(cx + dx, y, cz + dz) : gildedBrass(cx + dx, y, cz + dz), isSlatePanel ? 'tile' : 'brass');
        } else {
          g.set(cx + dx, y, cz + dz, darkIron(cx + dx, y, cz + dz), 'iron');
        }
      }
    }
  }

  // Interior dark-iron pedestal mount & yoke supporting the telescope cleanly to floor (y = 84..107)
  g.box(cx - 6, galleryY + 2, cz - 6, cx + 6, 94, cz + 6, darkIron, 'iron');
  g.box(cx - 4, 94, cz - 4, cx + 4, 102, cz + 4, plinthStone, 'stone');
  // Twin curved trunnion yoke arms clasping telescope midpoint
  const yokeX = cx;
  const yokeY = 108;
  const yokeZ = cz;
  drawBeam6(g, cx - 3, 101, cz - 1, cx - 8, yokeY, cz - 1, darkIron, 'iron', 2, 2, 2);
  drawBeam6(g, cx + 3, 101, cz - 1, cx + 8, yokeY, cz - 1, darkIron, 'iron', 2, 2, 2);
  drawBeam6(g, cx - 8, yokeY, cz - 1, cx + 8, yokeY, cz - 1, agedBrass, 'brass', 1, 2, 2);

  // Projecting gilded-brass spyglass telescope barrel angling skyward out of the split dome!
  const pitch = 0.62; // ~35.5 deg elevation
  const dirX = slitDirX * Math.cos(pitch);
  const dirY = Math.sin(pitch);
  const dirZ = slitDirZ * Math.cos(pitch);

  // Rear counterweight rod & brass ballast sphere
  const cwX = yokeX - dirX * 13;
  const cwY = yokeY - dirY * 13;
  const cwZ = yokeZ - dirZ * 13;
  drawLine6(g, yokeX, yokeY, yokeZ, cwX, cwY, cwZ, darkIron, 'iron', 2.2);
  g.ellipsoid(cwX, cwY, cwZ, 3.8, 3.8, 3.8, agedBrass, 'brass');

  // Tapered classic brass refractor spyglass barrel projecting well outside the split dome!
  const segCount = 44;
  for (let i = -4; i <= segCount; i += 1) {
    const px = yokeX + dirX * i;
    const py = yokeY + dirY * i;
    const pz = yokeZ + dirZ * i;
    const t = clamp((i + 4) / (segCount + 4), 0, 1);
    const isCollar = (i === 4 || i === 16 || i === 28 || i === 38);
    const isHood = (i >= segCount - 4);
    const rad = 2.4 + t * 1.6 + (isCollar ? 0.75 : 0) + (isHood ? 0.85 : 0);
    g.ellipsoid(
      px,
      py,
      pz,
      rad,
      rad,
      rad,
      (isCollar || isHood) ? gildedBrass : (i % 12 < 7 ? agedBrass : darkIron),
      (isCollar || isHood) ? 'brass' : (i % 12 < 7 ? 'brass' : 'iron')
    );
  }
  // Hollow recessed objective hood rim & gleaming starlight coated glass lens inside muzzle
  const muzzleX = yokeX + dirX * (segCount + 1);
  const muzzleY = yokeY + dirY * (segCount + 1);
  const muzzleZ = yokeZ + dirZ * (segCount + 1);
  g.ellipsoid(muzzleX - dirX * 0.6, muzzleY - dirY * 0.6, muzzleZ - dirZ * 0.6, 4.1, 4.1, 4.1, starGlass, 'glass');
  g.ellipsoid(muzzleX + dirX * 0.4, muzzleY + dirY * 0.4, muzzleZ + dirZ * 0.4, 2.3, 2.3, 2.3, zodiacGlow, 'emissive_rune');
  // Brass dew-shield collar framing the outer objective glass
  for (let a = 0; a < 20; a += 1) {
    const th = (a / 20) * Math.PI * 2;
    const upX = -slitDirX * dirY;
    const upY = Math.cos(pitch);
    const upZ = -slitDirZ * dirY;
    const rx = muzzleX + (slitPerpX * Math.cos(th) + upX * Math.sin(th)) * 4.2;
    const ry = muzzleY + (upY * Math.sin(th)) * 4.2;
    const rz = muzzleZ + (slitPerpZ * Math.cos(th) + upZ * Math.sin(th)) * 4.2;
    g.box(Math.round(rx) - 1, Math.round(ry) - 1, Math.round(rz) - 1, Math.round(rx), Math.round(ry), Math.round(rz), gildedBrass, 'brass');
  }

  // Rear crown gilded-brass armillary rings & cerulean star-beacon finial (exact y = 147 -> 7.40m!)
  const finX = Math.round(cx - slitDirX * 14);
  const finZ = Math.round(cz - slitDirZ * 14);
  // Base collar seated solidly into rear dome apex shell (y = 117..125)
  g.box(finX - 2, 117, finZ - 2, finX + 2, 128, finZ + 2, gildedBrass, 'brass');
  drawBeam6(g, finX - 1, 127, finZ - 1, finX - 1, 145, finZ - 1, gildedBrass, 'brass', 2, 1, 2);
  // Intersecting brass armillary meridian ring around beacon
  for (let a = 0; a < 24; a += 1) {
    const th = (a / 24) * Math.PI * 2;
    const rx = finX + Math.cos(th) * 6.5;
    const ry = 136 + Math.sin(th) * 6.5;
    drawLine6(g, rx, ry, finZ, finX + Math.cos(th + 0.27) * 6.5, 136 + Math.sin(th + 0.27) * 6.5, finZ, gildedBrass, 'brass', 0.9);
    const rz2 = finZ + Math.cos(th) * 6.5;
    drawLine6(g, finX, ry, rz2, finX, 136 + Math.sin(th + 0.27) * 6.5, finZ + Math.cos(th + 0.27) * 6.5, agedBrass, 'brass', 0.85);
  }
  // Star-beacon orb inside armillary + pinnacle tip at exact y = 147
  g.ellipsoid(finX, 136, finZ, 2.6, 2.6, 2.6, zodiacGlow, 'emissive_rune');
  g.box(finX - 1, 143, finZ - 1, finX + 1, 147, finZ + 1, gildedBrass, 'brass');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_entry_steps`,
      minX: -0.85,
      maxX: 0.85,
      minZ: 2.15,
      maxZ: 2.9,
      topY: 0.35,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_porch_landing`,
      minX: -0.8,
      maxX: 0.8,
      minZ: 1.25,
      maxZ: 2.2,
      topY: 0.6,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_vestibule_floor`,
      minX: -1.1,
      maxX: 1.1,
      minZ: -1.1,
      maxZ: 1.1,
      topY: 0.6,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'glaze',
    }),
    Object.freeze({
      id: `span_${entryId}_observation_gallery`,
      minX: -1.7,
      maxX: 1.7,
      minZ: -1.7,
      maxZ: 1.7,
      topY: 4.2,
      bottomY: 4.1,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishArcaneHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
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
  name: '银尖塔星象观星台',
  nameEn: 'Silver Spire Star Observatory',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  doorClearWidthM: DOOR_CLEAR_WIDTH_M,
  surfaceSpans: SURFACE_SPANS,
  buildVisual,
  build,
});

export default entry;
