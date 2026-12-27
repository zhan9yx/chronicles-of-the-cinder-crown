/**
 * @file src/content/packs/buildings_civic/arcane_towers_and_observatories/arc_underdark_drow_scrying_spire_chamber.js
 * Underdark Drow Scrying Spire Chamber (`underdark_mycelium_cavern`, `underdark_drow_enclave`).
 *
 * Sculpted at VS = 0.05m (5.60m W x 6.80m H x 5.60m D -> 112 x 136 x 112 vox):
 * - Faceted hexagonal dark volcanic obsidian dais with wrought-silver radial web inlays
 * - DRY concave glazed scrying mirror basin at center (`fluidContainers: [{ initialMass: 0, dryShell: true,
 *   forbidStaticWater: true }]`, ZERO static water voxels!) with inlaid silver astrolabe sigil
 * - Six perimeter violet `emissive_rune` crystal obelisk prisms held in wrought-silver claw clamps
 * - Steeply swept faceted obsidian & wrought-silver hex-pavilion with razor lancet arches
 *   (honest 36-vox / 1.80m clear archway on +Z/-Z), hanging violet diamond lanterns & spire crown
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clamp,
  drawBeam6,
  drawCrystalSpire,
  drawLine6,
  finishArcaneHandle,
  hexNorm,
  pinFootprintBounds,
} from './arcane_helpers.js';

export const entryId = 'arc_underdark_drow_scrying_spire_chamber';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'underdark_mycelium_cavern';
export const ATLAS_BELT_ID = 'deepwell_mycelium';
export const POLITY_ID = 'underdark_drow_enclave';
export const DOOR_CLEAR_WIDTH_M = 1.8; // 36 voxels clear pointed-arch bay
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'iron',
  'forged_metal',
  'glaze',
  'glass',
  'brass',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'underdark_drow_scrying_mirror_basin_dry',
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
    shape: 'hexagonal_concave_scrying_mirror_basin',
    floorY: 0.7,
    rimY: 1.15,
  }),
]);

function buildGrid() {
  const dimX = 120;
  const dimY = 144;
  const dimZ = 120;
  const cx = 60;
  const cz = 60;

  // Target occupied bounds: 112 x 136 x 112 voxels = 5.60m W x 6.80m H x 5.60m D
  const xMin = 4;
  const xMax = 115;
  const zMin = 4;
  const zMax = 115;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const obsidian = (x, y, z) => {
    const base = dressedBlockColor(x, y, z, {
      baseHex: 0x201a30,
      plane: 'xy',
      courseH: 6,
      blockW: 10,
      mortarHex: 0x100d18,
      variation: 0.08,
      seed: 601,
    });
    const sheen = Math.sin(x * 0.16 + y * 0.14 - z * 0.15) * 0.5 + 0.5;
    return lerpColorHex(base, 0x3b2f59, sheen * 0.35);
  };
  const obsidianXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x29223c,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0x130f20,
    variation: 0.07,
    seed: 607,
  });
  const wroughtSilver = (x, y, z) => {
    const s = Math.sin(x * 0.22 + y * 0.2 + z * 0.22) * 0.5 + 0.5;
    return lerpColorHex(0x8892aa, 0xd8e0f0, s * 0.72 + 0.2);
  };
  const silverDark = (x, y, z) => {
    const s = Math.sin(x * 0.24 + y * 0.18 + z * 0.24) * 0.5 + 0.5;
    return lerpColorHex(0x525a70, 0x9aa4bc, s * 0.7 + 0.18);
  };
  const electrumAccent = (x, y, z) => {
    const s = Math.sin(x * 0.2 + y * 0.25 + z * 0.2) * 0.5 + 0.5;
    return lerpColorHex(0xb4a9c4, 0xe8dff2, s * 0.65 + 0.25);
  };
  const dryMirrorGlaze = (x, y, z) => {
    const r = Math.hypot(x - cx, z - cz);
    const swirl = Math.sin(r * 0.45 + Math.atan2(z - cz, x - cx) * 2) * 0.5 + 0.5;
    return lerpColorHex(0x161c34, 0x4b5b8c, swirl * 0.65 + 0.2);
  };
  const violetGlow = (x, y, z) => {
    const p = Math.sin(x * 0.32 + y * 0.38 + z * 0.32) * 0.5 + 0.5;
    return p > 0.65 ? 0xf0ccff : p > 0.26 ? 0xa34dff : 0x5c1cb0;
  };
  const lanternGlass = 0xc5a8f0;

  // ---------------------------------------------------------------------------
  // 1. Stepped Faceted Hexagonal Obsidian Dais & Silver Web Inlay (y = 0..11)
  // ---------------------------------------------------------------------------
  const daisTopY = 11;
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const h = hexNorm(dx, dz, 53);
      const keepCardinal = (Math.abs(dx) >= 52 && Math.abs(dz) <= 8) || (Math.abs(dz) >= 52 && Math.abs(dx) <= 8);
      if (h > 1.03 && !keepCardinal) continue;
      g.set(x, 0, z, obsidian(x, 0, z), 'stone');
      g.set(x, 1, z, obsidian(x, 1, z), 'stone');
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, obsidian, 'stone');

  // Lower obsidian step (y = 2..5) & upper carved terrace dais (y = 6..11)
  for (let z = cz - 50; z <= cz + 50; z += 1) {
    for (let x = cx - 52; x <= cx + 52; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const h = hexNorm(dx, dz, 43);
      if (h <= 1.08) {
        for (let y = 2; y <= 5; y += 1) {
          g.set(x, y, z, y === 5 || h > 1.01 ? obsidianXZ(x, y, z) : obsidian(x, y, z), y === 5 || h > 1.01 ? 'ashlar' : 'stone');
        }
      }
      if (h <= 0.96) {
        for (let y = 6; y <= daisTopY; y += 1) {
          if (y === daisTopY) {
            const r = Math.hypot(dx, dz);
            const ang = Math.atan2(dz, dx);
            const webSpoke = Math.abs(Math.sin(ang * 3)) < 0.08 && r >= 15 && r <= 38;
            const webRing = (r >= 24.0 && r <= 25.4) || (r >= 33.5 && r <= 34.8);
            if (webSpoke || webRing) {
              g.set(x, y, z, wroughtSilver(x, y, z), 'forged_metal');
            } else {
              g.set(x, y, z, obsidianXZ(x, y, z), 'ashlar');
            }
          } else {
            g.set(x, y, z, h > 0.91 ? obsidianXZ(x, y, z) : obsidian(x, y, z), h > 0.91 ? 'ashlar' : 'stone');
          }
        }
      }
    }
  }

  // Broad pointed-flank obsidian stairs on +Z and -Z framing wide open archway
  for (const dir of [-1, 1]) {
    g.box(cx - 18, 2, cz + dir * 40, cx + 18, 5, cz + dir * 51, obsidianXZ, 'ashlar');
    g.box(cx - 16, 6, cz + dir * 37, cx + 16, 8, cz + dir * 46, obsidianXZ, 'ashlar');
    g.box(cx - 15, 9, cz + dir * 34, cx + 15, 11, cz + dir * 41, obsidianXZ, 'ashlar');
    // Silver edge nosing strip on stair treads
    g.box(cx - 17, 5, cz + dir * 50, cx + 17, 5, cz + dir * 51, wroughtSilver, 'forged_metal');
    g.box(cx - 15, 8, cz + dir * 45, cx + 15, 8, cz + dir * 46, wroughtSilver, 'forged_metal');
  }

  // ---------------------------------------------------------------------------
  // 2. Central DRY Concave Glazed Scrying Mirror Basin (ZERO Static Water!)
  // ---------------------------------------------------------------------------
  // Carved obsidian lotus pedestal (y = 12..14)
  for (let y = daisTopY + 1; y <= 14; y += 1) {
    const r = y === 12 ? 12.5 : y === 13 ? 10.5 : 12.0;
    for (let dz = -14; dz <= 14; dz += 1) {
      for (let dx = -14; dx <= 14; dx += 1) {
        if (hexNorm(dx, dz, r) <= 1.0) {
          g.set(cx + dx, y, cz + dz, y === 14 ? wroughtSilver(cx + dx, y, cz + dz) : obsidian(cx + dx, y, cz + dz), y === 14 ? 'forged_metal' : 'stone');
        }
      }
    }
  }
  // Hollow flared concave hexagonal dark glazed mirror bowl (floor at y=14 -> 0.70m, rim at y=23 -> 1.15m!)
  for (let y = 14; y <= 23; y += 1) {
    const t = (y - 14) / 9;
    const outerR = 11.2 + Math.pow(t, 0.85) * 6.4;
    const innerR = y <= 14 ? 0 : outerR - 2.6;
    for (let dz = -20; dz <= 20; dz += 1) {
      for (let dx = -20; dx <= 20; dx += 1) {
        const ho = hexNorm(dx, dz, outerR);
        if (ho > 1.0) continue;
        const hi = innerR > 0 ? hexNorm(dx, dz, innerR) : 2.0;
        if (y === 14 || hi >= 1.0) {
          const isOuterShell = ho > 0.90 && y < 23;
          const isSilverRim = y === 23 && ho >= 0.88 && ho <= 0.97;
          if (isSilverRim) {
            g.set(cx + dx, y, cz + dz, wroughtSilver(cx + dx, y, cz + dz), 'forged_metal');
          } else if (isOuterShell) {
            g.set(cx + dx, y, cz + dz, obsidian(cx + dx, y, cz + dz), 'stone');
          } else {
            g.set(cx + dx, y, cz + dz, dryMirrorGlaze(cx + dx, y, cz + dz), 'glaze');
          }
        }
      }
    }
  }
  // Flush dry wrought-silver & electrum scrying star sigil inlaid at bottom of dry mirror bowl (y = 14)
  for (let dz = -8; dz <= 8; dz += 1) {
    for (let dx = -8; dx <= 8; dx += 1) {
      const r = Math.hypot(dx, dz);
      const isRing = r >= 5.2 && r <= 6.2;
      const isCross = (Math.abs(dx) <= 0.6 || Math.abs(dz) <= 0.6) && r <= 6.2;
      if (isRing || isCross) {
        g.set(cx + dx, 14, cz + dz, electrumAccent(cx + dx, 14, cz + dz), 'brass');
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Six Ringed Violet Crystal Obelisk Prisms & Obsidian Hex-Pavilion Piers
  // ---------------------------------------------------------------------------
  const colPositions = [];
  for (let i = 0; i < 6; i += 1) {
    const ang = (i * Math.PI) / 3; // Vertices at +-X, +-60 deg -> flat faces open on +Z/-Z!
    const ox = Math.round(cx + Math.cos(ang) * 32);
    const oz = Math.round(cz + Math.sin(ang) * 32);
    const px = Math.round(cx + Math.cos(ang) * 41);
    const pz = Math.round(cz + Math.sin(ang) * 41);
    colPositions.push([px, pz, ang, ox, oz]);

    // Inner violet crystal obelisk prism seated in clawed obsidian-silver pedestal!
    g.box(ox - 4, daisTopY + 1, oz - 4, ox + 4, daisTopY + 8, oz + 4, obsidian, 'stone');
    g.box(ox - 5, daisTopY + 8, oz - 5, ox + 5, daisTopY + 10, oz + 5, wroughtSilver, 'forged_metal');
    drawCrystalSpire(g, {
      cx: ox,
      cz: oz,
      y0: daisTopY + 10,
      y1: 58,
      baseRadius: 3.4,
      midRadius: 4.1,
      tipRadius: 1.2,
      shoulderT: 0.72,
      deepHex: 0x5217a1,
      midHex: 0x9f4aff,
      highHex: 0xf1cbff,
      matKey: 'emissive_rune',
      rotOffset: ang,
    });
    // Four wrought-silver spider-leg claw clamps cradling each violet obelisk
    for (let c = 0; c < 4; c += 1) {
      const ca = (c * Math.PI) / 2 + Math.PI / 4;
      drawBeam6(
        g,
        ox + Math.cos(ca) * 4.5, daisTopY + 9, oz + Math.sin(ca) * 4.5,
        ox + Math.cos(ca) * 3.8, 30, oz + Math.sin(ca) * 3.8,
        wroughtSilver,
        'forged_metal',
        1, 1, 1
      );
    }

    // Outer razor-faceted obsidian buttress pier arching upward into hex-pavilion roof
    g.box(px - 3, daisTopY + 1, pz - 3, px + 3, daisTopY + 7, pz + 3, obsidian, 'stone');
    drawBeam6(g, px - 1, daisTopY + 6, pz - 1, Math.round(cx + Math.cos(ang) * 35), 74, Math.round(cz + Math.sin(ang) * 35), obsidian, 'stone', 3, 2, 3);
    // Silver spine rib along outer buttress edge
    drawLine6(
      g,
      px + Math.cos(ang) * 2.5, daisTopY + 4, pz + Math.sin(ang) * 2.5,
      cx + Math.cos(ang) * 37.5, 76, cz + Math.sin(ang) * 37.5,
      wroughtSilver,
      'forged_metal',
      1.1
    );
    // Linking strut from pier to obelisk pedestal for rock-solid grounding
    drawBeam6(g, px, daisTopY + 3, pz, ox, daisTopY + 3, oz, silverDark, 'iron', 1, 1, 1);
  }

  // Pointed gothic lancet arches & wrought-silver filigree tracery joining all 6 piers
  for (let i = 0; i < 6; i += 1) {
    const [x0, z0, a0] = colPositions[i];
    const [x1, z1, a1] = colPositions[(i + 1) % 6];
    const rx0 = cx + Math.cos(a0) * 36;
    const rz0 = cz + Math.sin(a0) * 36;
    const rx1 = cx + Math.cos(a1) * 36;
    const rz1 = cz + Math.sin(a1) * 36;
    const mx = (rx0 + rx1) * 0.5;
    const mz = (rz0 + rz1) * 0.5;
    // Steep pointed drow lancet arch rising to y = 76
    const halfSegs = 12;
    for (let s = 0; s < halfSegs; s += 1) {
      const t0 = s / halfSegs;
      const t1 = (s + 1) / halfSegs;
      const yA = 56 + Math.pow(t0, 0.75) * 20;
      const yB = 56 + Math.pow(t1, 0.75) * 20;
      drawLine6(g, rx0 + (mx - rx0) * t0, yA, rz0 + (mz - rz0) * t0, rx0 + (mx - rx0) * t1, yB, rz0 + (mz - rz0) * t1, wroughtSilver, 'forged_metal', 1.3);
      drawLine6(g, rx1 + (mx - rx1) * t0, yA, rz1 + (mz - rz1) * t0, rx1 + (mx - rx1) * t1, yB, rz1 + (mz - rz1) * t1, wroughtSilver, 'forged_metal', 1.3);
    }
    // Horizontal ring tie-beam crowning the arches at y = 73..76
    drawBeam6(g, rx0 - 1, 73, rz0 - 1, rx1 - 1, 73, rz1 - 1, obsidian, 'stone', 2, 3, 2);
    drawBeam6(g, rx0, 76, rz0, rx1, 76, rz1, wroughtSilver, 'forged_metal', 1, 1, 1);

    // Ornate low wrought-silver web balustrades on the 4 side bays (leave +Z i=1 & -Z i=4 WIDE OPEN!)
    if (i !== 1 && i !== 4) {
      drawBeam6(g, x0, daisTopY + 13, z0, x1, daisTopY + 13, z1, wroughtSilver, 'forged_metal', 1, 1, 1);
      drawBeam6(g, x0, daisTopY + 7, z0, x1, daisTopY + 7, z1, silverDark, 'iron', 1, 1, 1);
      for (const t of [0.25, 0.5, 0.75]) {
        const bx = Math.round(x0 + (x1 - x0) * t);
        const bz = Math.round(z0 + (z1 - z0) * t);
        g.box(bx - 1, daisTopY + 1, bz - 1, bx + 1, daisTopY + 13, bz + 1, silverDark, 'iron');
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Steeply Swept Faceted Obsidian Pagoda-Spire & Silver Crown (y = 72..135 -> 6.80m!)
  // ---------------------------------------------------------------------------
  // Lower sweeping upturned hexagonal obsidian pavilion blade roof (y = 72..97)
  const roofMaxR = 45;
  const roofMinR = 16;
  for (let z = cz - 48; z <= cz + 48; z += 1) {
    for (let x = cx - 52; x <= cx + 52; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const h = hexNorm(dx, dz, roofMaxR);
      if (h > 1.0 || h < roofMinR / roofMaxR) continue;
      const ang = Math.atan2(dz, dx);
      const vertexPull = Math.pow(Math.abs(Math.cos(ang * 3)), 4);
      const t = clamp((1.0 - h) / (1.0 - roofMinR / roofMaxR), 0, 1);
      const ry = Math.round(72 + Math.pow(t, 1.38) * 24 + (1 - t) * vertexPull * 5.2);
      g.set(x, ry - 2, z, obsidian(x, ry - 2, z), 'stone');
      g.set(x, ry - 1, z, obsidian(x, ry - 1, z), 'stone');
      g.set(x, ry, z, obsidian(x, ry, z), 'ashlar');
      g.set(x, ry + 1, z, obsidian(x, ry + 1, z), 'ashlar');
    }
  }
  // Six razor wrought-silver hip ribs curving dramatically upward into crescent eaves spikes
  for (let i = 0; i < 6; i += 1) {
    const ang = (i * Math.PI) / 3;
    const tipR = roofMaxR * 1.13;
    const tx = clamp(cx + Math.cos(ang) * tipR, xMin + 2, xMax - 2);
    const tz = clamp(cz + Math.sin(ang) * tipR, zMin + 2, zMax - 2);
    drawLine6(g, cx + Math.cos(ang) * 15, 96, cz + Math.sin(ang) * 15, tx, 76, tz, wroughtSilver, 'forged_metal', 1.2);
    // Upturned crescent spike tip
    drawLine6(g, tx, 76, tz, clamp(tx + Math.cos(ang) * 2.5, xMin + 1, xMax - 1), 82, clamp(tz + Math.sin(ang) * 2.5, zMin + 1, zMax - 1), wroughtSilver, 'forged_metal', 0.9);
  }

  // Open lancet glowing clerestory drum neck bridging lower & upper spire tiers (y = 93..105)
  for (let y = 93; y <= 105; y += 1) {
    for (let dz = -19; dz <= 19; dz += 1) {
      for (let dx = -19; dx <= 19; dx += 1) {
        const h = hexNorm(dx, dz, 17.5);
        if (h <= 1.0 && h >= 0.78) {
          const isPost = Math.abs(Math.cos(Math.atan2(dz, dx) * 3)) > 0.85 || y <= 95 || y >= 103;
          if (isPost) {
            g.set(cx + dx, y, cz + dz, y === 95 || y === 103 ? wroughtSilver(cx + dx, y, cz + dz) : obsidian(cx + dx, y, cz + dz), y === 95 || y === 103 ? 'forged_metal' : 'stone');
          } else {
            g.set(cx + dx, y, cz + dz, h > 0.90 ? lanternGlass : violetGlow(cx + dx, y, cz + dz), h > 0.90 ? 'glass' : 'emissive_rune');
          }
        }
      }
    }
  }

  // Steep razor hexagonal spire crown tapering cleanly to y = 123
  for (let y = 104; y <= 123; y += 1) {
    const t = (y - 104) / 19;
    const rad = 21.5 * Math.pow(1 - t, 1.05) + 2.5 * t;
    const rCeil = Math.ceil(rad + 2);
    for (let dz = -rCeil; dz <= rCeil; dz += 1) {
      for (let dx = -rCeil; dx <= rCeil; dx += 1) {
        const h = hexNorm(dx, dz, rad);
        if (h > 1.0 || (y < 118 && h < 0.70)) continue;
        const isEdge = h > 0.90 && Math.abs(Math.cos(Math.atan2(dz, dx) * 3)) > 0.92;
        g.set(cx + dx, y, cz + dz, isEdge ? wroughtSilver(cx + dx, y, cz + dz) : obsidian(cx + dx, y, cz + dz), isEdge ? 'forged_metal' : 'ashlar');
      }
    }
  }

  // Crowning wrought-silver spider-arch cage clasping glowing violet scrying star-spire (exact y = 135 -> 6.80m!)
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2;
    drawLine6(g, cx + Math.cos(a) * 4.5, 121, cz + Math.sin(a) * 4.5, cx + Math.cos(a) * 5.8, 128, cz + Math.sin(a) * 5.8, wroughtSilver, 'forged_metal', 1.0);
    drawLine6(g, cx + Math.cos(a) * 5.8, 128, cz + Math.sin(a) * 5.8, cx, 134, cz, wroughtSilver, 'forged_metal', 0.95);
  }
  g.ellipsoid(cx, 127, cz, 3.0, 4.2, 3.0, violetGlow, 'emissive_rune');
  g.box(cx - 1, 122, cz - 1, cx + 1, 135, cz + 1, wroughtSilver, 'forged_metal');
  g.ellipsoid(cx, 127, cz, 2.8, 3.6, 2.8, violetGlow, 'emissive_rune');

  // ---------------------------------------------------------------------------
  // 5. Six Hanging Obsidian & Violet Diamond Lanterns Under Upturned Eaves
  // ---------------------------------------------------------------------------
  for (let i = 0; i < 6; i += 1) {
    const ang = (i * Math.PI) / 3;
    const lx = Math.round(cx + Math.cos(ang) * 44);
    const lz = Math.round(cz + Math.sin(ang) * 44);
    // Solid 6-connected silver suspension chain anchored straight into upturned hip rib
    drawLine6(g, lx, 77, lz, lx, 62, lz, wroughtSilver, 'forged_metal', 0.95);
    g.box(lx - 2, 61, lz - 2, lx + 2, 62, lz + 2, silverDark, 'iron');
    g.box(lx - 2, 55, lz - 2, lx + 2, 56, lz + 2, silverDark, 'iron');
    g.box(lx - 2, 57, lz - 2, lx + 2, 60, lz + 2, lanternGlass, 'glass');
    g.box(lx - 1, 57, lz - 1, lx + 1, 60, lz + 1, violetGlow, 'emissive_rune');
    // Razor lower lantern pendant spike
    g.box(lx - 1, 53, lz - 1, lx + 1, 55, lz + 1, wroughtSilver, 'forged_metal');
  }

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_front_stair`,
      minX: -0.9,
      maxX: 0.9,
      minZ: 1.9,
      maxZ: 2.6,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_obsidian_dais`,
      minX: -1.9,
      maxX: 1.9,
      minZ: -1.9,
      maxZ: 1.9,
      topY: 0.6,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_dry_mirror_floor`,
      minX: -0.55,
      maxX: 0.55,
      minZ: -0.55,
      maxZ: 0.55,
      topY: 0.75,
      bottomY: 0.6,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'glaze',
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
    forbidStaticWater,
    fluidContainers,
    heightGroundShade: 0.09,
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
  name: '幽暗卓尔占星曜石圣殿',
  nameEn: 'Underdark Drow Scrying Spire Chamber',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  doorClearWidthM: DOOR_CLEAR_WIDTH_M,
  forbidStaticWater,
  fluidContainers,
  surfaceSpans: SURFACE_SPANS,
  buildVisual,
  build,
});

export default entry;
