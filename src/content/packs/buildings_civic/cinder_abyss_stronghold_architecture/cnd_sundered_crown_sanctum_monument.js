/**
 * @file src/content/packs/buildings_civic/cinder_abyss_stronghold_architecture/cnd_sundered_crown_sanctum_monument.js
 * Sundered Crown Sanctum Monument (`cinder_charred_thicket`, `kingdom_morningstar`).
 *
 * Sculpted at VS = 0.05m (5.80m W x 6.60m H x 5.80m D):
 * - Concentric octagonal royal cream-marble & obsidian dais split diagonally by a
 *   glowing amber-crimson `emissive_rune` tectonic fault line
 * - Surviving pre-cataclysm Morningstar cream-marble fluted colonnade piers with
 *   gilded-bronze capitals & royal crimson-gold standard on the intact side (`-X/+Z`),
 *   contrasted against encroaching hexagonal dark basalt & fallen marble drums (`+X/-Z`)
 * - Wide `1.50m` clear vaulted sanctuary portal framing a cracked royal reliquary pedestal
 * - Monumental fractured gilded-bronze crown halo arch (6.60m) with radiating sun-crown
 *   prongs, torn obsidian rift wedge & glowing amber-crimson fault veins bridging the break
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  VOXEL_SIZE_METERS,
  clamp,
  drawBeam6,
  drawHexBasaltColumn,
  drawLine6,
  drawPolylineTapered6,
  drawTatteredBannerZ,
  finishStrongholdHandle,
  hash2,
  makeCinderPalettes,
  octNorm,
  pinVolcanicFootprint,
} from './cinder_helpers.js';

export const entryId = 'cnd_sundered_crown_sanctum_monument';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'cinder_charred_thicket';
export const ATLAS_BELT_ID = 'copper_uplands';
export const POLITY_ID = 'kingdom_morningstar';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'glaze',
  'tile',
  'brass',
  'iron',
  'fabric',
  'soil',
  'emissive_rune',
]);

/**
 * Signed diagonal coordinate separating surviving Morningstar cream-marble side
 * (`s < 0`, toward -X / +Z) from volcanic basalt-swallowed ruin side (`s > 0`, toward +X / -Z).
 */
function faultSigned(dx, dz) {
  return dx * 0.72 - dz * 0.69 + Math.sin(dx * 0.14 + dz * 0.11) * 4.2;
}

function buildGrid() {
  const dimX = 124;
  const dimY = 140;
  const dimZ = 124;
  const cx = 62;
  const cz = 62;

  // Exact bounds aligned to 2x2x2 LOD1 bins:
  // x: [4..119] = 116 vox = 5.80m, y: [0..131] = 132 vox = 6.60m, z: [4..119] = 116 vox = 5.80m
  const xMin = 4;
  const xMax = 119;
  const zMin = 4;
  const zMax = 119;
  const yMax = 131;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });
  const p = makeCinderPalettes(421);

  // ---------------------------------------------------------------------------
  // 1. Dual-World Fractured Octagonal Dais (Cream Marble vs Dark Basalt, y = 0..16)
  // ---------------------------------------------------------------------------
  const deckY = 15; // 0.80m top floor
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const ho = octNorm(dx, dz, 54);
      const keepToe = (Math.abs(dx) >= 53 && Math.abs(dz) <= 7) || (Math.abs(dz) >= 53 && Math.abs(dx) <= 7);
      if (ho > 1.03 && !keepToe) continue;
      const s = faultSigned(dx, dz);
      const isFault = Math.abs(s) <= 2.3 && ho < 0.96;
      const isBasalt = s > 0;
      const ang = Math.atan2(dz, dx);
      const soilBand = ho > 0.91 + Math.sin(ang * 5 + 0.7) * 0.035;
      if (isFault) {
        g.set(x, 0, z, p.emberGlow(x, 0, z, 0.92), 'emissive_rune');
        g.set(x, 1, z, p.emberGlow(x, 1, z, 0.98), 'emissive_rune');
      } else if (isBasalt) {
        if (soilBand) {
          g.set(x, 0, z, p.ashSoil(x, 0, z), 'soil');
          g.set(x, 1, z, p.ashSoil(x, 1, z), 'soil');
        } else {
          g.set(x, 0, z, p.basaltXZ(x, 0, z), 'stone');
          g.set(x, 1, z, p.obsidianGloss(x, 1, z), 'glaze');
        }
      } else {
        if (ho > 0.95) {
          g.set(x, 0, z, p.basaltRaw(x, 0, z), 'stone');
          g.set(x, 1, z, p.ashSoil(x, 1, z), 'soil');
        } else if (ho > 0.89) {
          g.set(x, 0, z, p.marbleCreamXZ(x, 0, z), 'ashlar');
          g.set(x, 1, z, shadeColorHex(p.marbleCreamXZ(x, 1, z), 0.84), 'ashlar');
        } else {
          g.set(x, 0, z, p.marbleCreamXZ(x, 0, z), 'ashlar');
          g.set(x, 1, z, p.marbleCreamXZ(x, 1, z), 'ashlar');
        }
      }
    }
  }
  pinVolcanicFootprint(g, xMin, xMax, zMin, zMax, cx, cz, p.basaltRaw, 'stone');

  // Two stepped octagonal sanctuary tiers split across the glowing fault line!
  const tiers = [
    { r: 46, y0: 2, y1: 8 },
    { r: 38, y0: 9, y1: deckY },
  ];
  for (const tier of tiers) {
    for (let z = cz - tier.r; z <= cz + tier.r; z += 1) {
      for (let x = cx - tier.r; x <= cx + tier.r; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const h = octNorm(dx, dz, tier.r);
        if (h > 1.0) continue;
        const s = faultSigned(dx, dz);
        const isFault = Math.abs(s) <= 1.85;
        const isBasalt = s > 0;
        const r = Math.hypot(dx, dz);
        for (let y = tier.y0; y <= tier.y1; y += 1) {
          if (isFault) {
            // Glowing magma-amber rune vein recessed cleanly 1 vox on top floor!
            const glowY = y === tier.y1 && tier.y1 === deckY;
            if (glowY) {
              g.set(x, y - 1, z, p.emberGlow(x, y - 1, z, 0.96), 'emissive_rune');
            } else {
              g.set(x, y, z, p.emberGlow(x, y, z, 0.85), 'emissive_rune');
            }
            continue;
          }
          if (isBasalt) {
            const isRim = y === tier.y1 && h > 0.94;
            g.set(x, y, z, isRim ? p.ironCharred(x, y, z) : (y >= tier.y1 - 2 ? p.obsidianGloss(x, y, z) : p.basaltRaw(x, y, z)), isRim ? 'iron' : (y >= tier.y1 - 2 ? 'glaze' : 'stone'));
          } else {
            // Royal cream marble with inlaid gilded-bronze Morningstar sun ring!
            const isRim = y === tier.y1 && h > 0.94;
            const isSunRing = y === tier.y1 && tier.y1 === deckY && ((r >= 17 && r <= 19) || (Math.abs(dx) <= 1 && r <= 24) || (Math.abs(dz) <= 1 && r <= 24));
            if (isRim || isSunRing) {
              g.set(x, y, z, p.gildedBronze(x, y, z), 'brass');
            } else {
              g.set(x, y, z, y === tier.y1 ? p.marbleCreamXZ(x, y, z) : p.marbleCreamXY(x, y, z), 'ashlar');
            }
          }
        }
      }
    }
  }

  // Surviving royal front (+Z) staircase & half-collapsed rear (-Z) staircase
  for (const dir of [1, -1]) {
    for (let s = 0; s < 3; s += 1) {
      const z0 = cz + dir * (38 + (2 - s) * 4);
      const z1 = cz + dir * (38 + (3 - s) * 4 - 1);
      const zLo = Math.min(z0, z1);
      const zHi = Math.max(z0, z1);
      const topY = 5 + s * 5;
      for (let x = cx - 17; x <= cx + 17; x += 1) {
        const isDark = faultSigned(x - cx, dir * 42) > 0;
        g.box(x, 2, zLo, x, topY, zHi, isDark ? p.obsidianGloss : p.marbleCreamXZ, isDark ? 'glaze' : 'ashlar');
        if (!isDark && s === 2) {
          g.set(x, topY, zLo, 0xdfb152, 'brass');
        }
      }
    }
  }

  // Dramatic erupting hexagonal dark-basalt spikes devouring the +X / -Z side!
  const spikes = [
    [35, -34, 48, 7.6, -0.14, 0.14],
    [43, -22, 34, 6.4, -0.16, 0.12],
    [24, -42, 40, 6.8, -0.08, 0.18],
    [46, -8, 24, 5.8, -0.18, 0.08],
    [40, 12, 20, 5.5, -0.14, -0.08],
    [34, 29, 28, 6.2, -0.12, -0.12],
    [12, -45, 22, 5.5, -0.05, 0.16],
    [48, -32, 27, 6.0, -0.15, 0.12],
  ];
  for (const [ox, oz, h, r, tx, tz] of spikes) {
    drawHexBasaltColumn(g, cx + ox, cz + oz, 1, h, r, p.basaltRaw, 'stone', tx, tz);
  }
  // Obsidian glassy blades jutting up beside the basalt cluster (min 1.75 tip radius for LOD1 survival)
  drawPolylineTapered6(g, [[cx + 38, 12, cz - 26], [cx + 32, 36, cz - 18], [cx + 25, 58, cz - 12]], [4.4, 3.3, 1.9], p.obsidianGloss, 'glaze');
  drawPolylineTapered6(g, [[cx + 28, 12, cz - 36], [cx + 22, 32, cz - 28], [cx + 18, 49, cz - 22]], [3.8, 2.8, 1.8], p.obsidianGloss, 'glaze');
  // Glowing fault line creeping up the erupting obsidian flank
  drawLine6(g, cx + 30, 16, cz - 20, cx + 23, 46, cz - 13, (x, y, z) => p.emberGlow(x, y, z, 0.94), 'emissive_rune', 0.85);

  // Fallen shattered cream-marble column drums resting grounded on surviving outer edge!
  for (const [fx, fz, rad, len] of [[-42, -16, 4.2, 9], [-28, 41, 3.8, 7], [14, 42, 3.6, 6]]) {
    g.ellipsoid(cx + fx, 4, cz + fz, rad, 3.5, len * 0.65, p.marblePlaster, 'plaster');
    g.box(cx + fx - 2, 2, cz + fz - 2, cx + fx + 2, 6, cz + fz + 2, p.marbleCreamXY, 'ashlar');
  }

  // ---------------------------------------------------------------------------
  // 2. Half-Swallowed Royal Fluted Marble Colonnade (4 Piers, Clear 1.50m Portal!)
  // ---------------------------------------------------------------------------
  const pilX = 27;
  const pilZ = 22;
  const pierConfigs = [
    { sx: -1, sz: 1, mode: 'intact' },    // front-left noble Morningstar pier
    { sx: -1, sz: -1, mode: 'intact' },   // rear-left noble Morningstar pier
    { sx: 1, sz: 1, mode: 'cracked' },    // front-right swallowed halfway in basalt
    { sx: 1, sz: -1, mode: 'swallowed' }, // rear-right engulfed in obsidian & basalt
  ];
  for (const cfg of pierConfigs) {
    const px = cx + cfg.sx * pilX;
    const pz = cz + cfg.sz * pilZ;
    const topY = 74;
    // Stepped plinth base
    g.box(px - 6, deckY + 1, pz - 6, px + 6, deckY + 6, pz + 6, cfg.mode === 'swallowed' ? p.basaltRaw : p.marbleCreamXY, cfg.mode === 'swallowed' ? 'stone' : 'ashlar');
    g.box(px - 5, deckY + 7, pz - 5, px + 5, deckY + 8, pz + 5, p.gildedBronze, 'brass');

    // Fluted classical column shaft
    for (let y = deckY + 9; y <= topY; y += 1) {
      const leanX = cfg.mode === 'cracked' && y > 46 ? -Math.round((y - 46) * 0.08) : 0;
      const sxCol = px + leanX;
      const r = y < 68 ? 4.3 : 4.8;
      for (let dz = -5; dz <= 5; dz += 1) {
        for (let dx = -5; dx <= 5; dx += 1) {
          if (octNorm(dx, dz, r) > 1.0) continue;
          const isFlute = (Math.abs(dx) === 4 || Math.abs(dz) === 4) && ((dx + dz) % 2 === 0);
          const swallowedAtY =
            (cfg.mode === 'swallowed' && y < 56) ||
            (cfg.mode === 'cracked' && y < 38 && dx >= 0);
          if (swallowedAtY) {
            g.set(sxCol + dx, y, pz + dz, y % 3 === 0 ? p.obsidianGloss(sxCol + dx, y, pz + dz) : p.basaltRaw(sxCol + dx, y, pz + dz), y % 3 === 0 ? 'glaze' : 'stone');
          } else if (isFlute) {
            g.set(sxCol + dx, y, pz + dz, p.marblePlaster(sxCol + dx, y, pz + dz), 'plaster');
          } else {
            g.set(sxCol + dx, y, pz + dz, p.marbleCreamXY(sxCol + dx, y, pz + dz), 'ashlar');
          }
        }
      }
      // Glowing fault fracture winding up the cracked right pier!
      if (cfg.mode === 'cracked' && y >= 32 && y <= 54) {
        g.set(sxCol, y, pz + 4, p.emberGlow(sxCol, y, pz + 4, 0.9), 'emissive_rune');
      }
    }
    // Gilded-bronze Corinthian capital & abacus block
    const capX = cfg.mode === 'cracked' ? px - 2 : px;
    g.box(capX - 6, topY - 2, pz - 6, capX + 6, topY + 2, pz + 6, cfg.mode === 'swallowed' ? p.obsidianGloss : p.gildedBronze, cfg.mode === 'swallowed' ? 'glaze' : 'brass');
    g.box(capX - 7, topY + 3, pz - 7, capX + 7, topY + 5, pz + 7, cfg.mode === 'swallowed' ? p.basaltStone : p.marbleCreamXZ, cfg.mode === 'swallowed' ? 'stone' : 'ashlar');

    // Weathered crimson-and-gold Morningstar standards hung on the surviving intact piers!
    if (cfg.mode === 'intact') {
      drawTatteredBannerZ(
        g,
        px,
        pz + cfg.sz * 5,
        cfg.sz,
        66,
        24,
        4,
        p.crimsonCloth,
        p.gildedBronze,
        p.ironCharred,
        p.gildedBronze,
        cfg.sz > 0 ? 7 : 29
      );
    }
  }

  // Surviving sculpted cream-marble entablature beam connecting left piers (-X side) with classical dentils & triglyphs
  g.box(cx - pilX - 6, 75, cz - pilZ - 6, cx - pilX + 6, 82, cz + pilZ + 6, p.marbleCreamXY, 'ashlar');
  g.box(cx - pilX - 7, 81, cz - pilZ - 7, cx - pilX + 7, 83, cz + pilZ + 7, p.gildedBronze, 'brass');
  for (let dz = -pilZ - 4; dz <= pilZ + 4; dz += 4) {
    g.box(cx - pilX - 7, 79, cz + dz, cx - pilX - 7, 80, cz + dz + 1, p.marblePlaster, 'plaster');
    g.box(cx - pilX + 7, 79, cz + dz, cx - pilX + 7, 80, cz + dz + 1, p.marblePlaster, 'plaster');
    g.box(cx - pilX - 7, 76, cz + dz, cx - pilX - 7, 77, cz + dz, p.gildedBronze, 'brass');
    g.box(cx - pilX + 7, 76, cz + dz, cx - pilX + 7, 77, cz + dz, p.gildedBronze, 'brass');
  }
  g.box(cx - pilX - 5, 84, cz - pilZ - 4, cx - pilX + 5, 87, cz + pilZ + 4, p.slateTile, 'tile');
  // Continuous classical marble ridge coping & brass end acroteria (eliminates piano-key banding)
  g.box(cx - pilX - 2, 88, cz - pilZ - 3, cx - pilX + 2, 89, cz + pilZ + 3, p.marbleCreamXZ, 'ashlar');
  g.box(cx - pilX - 3, 88, cz - pilZ - 4, cx - pilX + 3, 91, cz - pilZ - 1, p.gildedBronze, 'brass');
  g.box(cx - pilX - 3, 88, cz + pilZ + 1, cx - pilX + 3, 91, cz + pilZ + 4, p.gildedBronze, 'brass');
  // Ruined right-side obsidian-crushed lintel beam
  g.box(cx + pilX - 8, 75, cz - pilZ - 5, cx + pilX + 5, 82, cz + pilZ + 5, p.obsidianGloss, 'glaze');
  g.box(cx + pilX - 7, 79, cz - 10, cx + pilX + 6, 83, cz + 12, p.basaltRaw, 'stone');

  // ---------------------------------------------------------------------------
  // 3. Central Sundered Royal Reliquary Pedestal (Inside Wide Open Sanctuary!)
  // ---------------------------------------------------------------------------
  // Notice front/rear clear distance between piers: 2 * 27 - 12 = 42 vox (2.10m clear!),
  // keeping pedestal slim (10 vox wide) or tucked cleanly back along rear axis so center
  // portal clearance remains honest >= 1.50m unobstructed width on front approach!
  const altZ = cz - 4;
  g.box(cx - 8, deckY + 1, altZ - 6, cx + 8, deckY + 4, altZ + 6, p.marbleCreamXY, 'ashlar');
  g.box(cx - 6, deckY + 5, altZ - 4, cx + 6, deckY + 14, altZ + 4, p.marblePlaster, 'plaster');
  // Diagonal dark obsidian rift splitting the royal altar in two!
  for (let y = deckY + 1; y <= deckY + 16; y += 1) {
    g.box(cx + 1, y, altZ - 4, cx + 6, y, altZ + 4, p.obsidianGloss, 'glaze');
    g.set(cx, y, altZ + 4, p.emberGlow(cx, y, altZ + 4, 0.96), 'emissive_rune');
    g.set(cx, y, altZ - 4, p.emberGlow(cx, y, altZ - 4, 0.96), 'emissive_rune');
  }
  // Golden sunburst crown relic shard glowing above the split pedestal
  g.box(cx - 7, deckY + 15, altZ - 5, cx + 7, deckY + 16, altZ + 5, p.gildedBronze, 'brass');
  g.box(cx - 3, deckY + 17, altZ - 2, cx + 2, deckY + 21, altZ + 2, (x, y, z) => p.emberGlow(x, y, z, 0.95), 'emissive_rune');
  g.box(cx - 4, deckY + 17, altZ - 3, cx - 2, deckY + 23, altZ + 3, p.gildedBronze, 'brass');
  g.box(cx + 2, deckY + 17, altZ - 3, cx + 4, deckY + 22, altZ + 3, p.ironCharred, 'iron');

  // ---------------------------------------------------------------------------
  // 4. Monumental Fractured Gilded-Bronze Crown Halo Arch (y = 78..131, 6.60m!)
  // ---------------------------------------------------------------------------
  const haloCenterY = 82;
  const haloRad = 32; // rises up to y = 114, crown prongs extend cleanly up to yMax = 131!
  // Base arch springing shoulders mounted solidly onto left/right entablatures
  for (let deg = 0; deg <= 180; deg += 1.5) {
    const rad = (deg * Math.PI) / 180;
    const ax = Math.round(cx - Math.cos(rad) * haloRad);
    const ay = Math.round(haloCenterY + Math.sin(rad) * haloRad);
    // Asymmetric dramatic rupture gap around deg = 112..134 bridged internally by molten amber-crimson rune fault!
    const inRupture = deg >= 112 && deg <= 134;
    if (inRupture) {
      // Glowing sundered magma-amber rune filament + jagged dark obsidian wedge bridging gap (6-connected!)
      drawLine6(g, ax, ay, cz - 3, ax, ay, cz + 3, (x, y, z) => p.emberGlow(x, y, z, 1.0), 'emissive_rune', 1.9);
      if (deg >= 120 && deg <= 126) {
        g.box(ax - 2, ay - 2, cz - 3, ax + 2, ay + 2, cz + 3, p.obsidianGloss, 'glaze');
      }
      continue;
    }

    // Main sculpted gilded-bronze royal arch ring (thick 4x5 vox cross-section for hero silhouette & LOD1)
    const isDarkSide = deg > 134;
    g.box(
      ax - 2,
      ay - 2,
      cz - 4,
      ax + 2,
      ay + 2,
      cz + 4,
      isDarkSide ? p.obsidianGloss : p.gildedBronze,
      isDarkSide ? 'glaze' : 'brass'
    );
    // Golden filigree inner trim beading on surviving Morningstar arch side
    if (!isDarkSide && Math.floor(deg) % 6 === 0) {
      g.box(ax - 1, ay - 3, cz - 2, ax + 1, ay - 2, cz + 2, p.marbleCreamXY, 'ashlar');
    }
    // Glowing fault trace along the fractured rim adjacent to the gap
    if ((deg >= 104 && deg < 112) || (deg > 134 && deg <= 144)) {
      g.box(ax - 1, ay - 1, cz + 4, ax + 1, ay + 1, cz + 5, (x, y, z) => p.emberGlow(x, y, z, 0.92), 'emissive_rune');
    }
  }

  // Seven radiating monumental Morningstar sun-crown prongs crowning the halo!
  // Apex prong at deg = 90 hits exact yMax = 131 (6.60m!) with >= 2x2 thickness!
  const prongs = [
    { deg: 26, len: 13, fractured: false },
    { deg: 48, len: 16, fractured: false },
    { deg: 70, len: 18, fractured: false },
    { deg: 90, len: 17, fractured: false }, // exact crown apex y = 82 + 32 + 17 = 131!
    { deg: 146, len: 14, fractured: true },
    { deg: 164, len: 11, fractured: true },
  ];
  for (const pr of prongs) {
    const rad = (pr.deg * Math.PI) / 180;
    const nx = -Math.cos(rad);
    const ny = Math.sin(rad);
    const bx = cx + nx * haloRad;
    const by = haloCenterY + ny * haloRad;
    const tx = cx + nx * (haloRad + pr.len);
    const ty = Math.min(yMax - 2, haloCenterY + ny * (haloRad + pr.len));
    drawPolylineTapered6(
      g,
      [
        [bx, by, cz],
        [(bx + tx) * 0.5, (by + ty) * 0.5, cz],
        [tx, ty, cz],
      ],
      [3.0, 2.1, 1.3],
      pr.fractured ? p.forgedIron : p.gildedBronze,
      pr.fractured ? 'iron' : 'brass'
    );
    // Glowing amber ember jewel set in crown prong face
    const jx = Math.round(bx + nx * 6);
    const jy = Math.round(by + ny * 6);
    g.box(jx - 1, jy - 1, cz - 3, jx + 1, jy + 1, cz + 3, (x, y, z) => p.emberGlow(x, y, z, 0.94), 'emissive_rune');
  }
  // Lock exact yMax = 131 (6.60m) apex gilded spearhead diamond (2x2 thick minimum for LOD1!)
  g.box(cx - 2, yMax - 5, cz - 2, cx + 1, yMax, cz + 1, p.gildedBronze, 'brass');
  g.box(cx - 3, yMax - 8, cz - 2, cx + 2, yMax - 5, cz + 1, p.gildedBronze, 'brass');
  g.box(cx - 1, yMax - 11, cz - 3, cx, yMax - 8, cz + 2, (x, y, z) => p.emberGlow(x, y, z, 0.98), 'emissive_rune');

  // Flanking outer royal obsidian-wrapped spandrel braces grounding halo into side piers
  for (const sx of [-1, 1]) {
    drawBeam6(g, cx + sx * pilX, 78, cz, cx + sx * 30, 86, cz, sx < 0 ? p.gildedBronze : p.obsidianGloss, sx < 0 ? 'brass' : 'glaze', 2, 2, 3);
  }

  return g;
}

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: `span_${entryId}_outer_sanctum_step`,
    minX: -2.25,
    maxX: 2.25,
    minZ: -2.25,
    maxZ: 2.25,
    topY: 0.45,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'ashlar',
  }),
  Object.freeze({
    id: `span_${entryId}_sanctuary_deck`,
    minX: -1.85,
    maxX: 1.85,
    minZ: -1.85,
    maxZ: 1.85,
    topY: 0.8,
    bottomY: 0.45,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'ashlar',
  }),
  Object.freeze({
    id: `span_${entryId}_front_portal_approach`,
    minX: -0.75,
    maxX: 0.75,
    minZ: 0.6,
    maxZ: 2.4,
    topY: 0.8,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'ashlar',
  }),
]);

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishStrongholdHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    forbidStaticWater,
    heightGroundShade: 0.13,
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
  name: '裂冠圣所纪念碑',
  nameEn: 'Sundered Crown Sanctum Monument',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  forbidStaticWater,
  surfaceSpans: SURFACE_SPANS,
  buildVisual,
  build,
});

export default entry;
