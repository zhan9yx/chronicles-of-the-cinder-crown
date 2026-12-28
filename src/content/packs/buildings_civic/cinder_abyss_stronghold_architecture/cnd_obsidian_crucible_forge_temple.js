/**
 * @file src/content/packs/buildings_civic/cinder_abyss_stronghold_architecture/cnd_obsidian_crucible_forge_temple.js
 * Obsidian Crucible Forge Temple (`cinder_charred_thicket`, `cinder_abyss_cult`).
 *
 * Sculpted at VS = 0.05m (6.80m W x 5.80m H x 5.80m D):
 * - Stepped volcanic-obsidian & dark-basalt ziggurat sanctuary terrace with broad
 *   twin ceremonial stairs (`+Z` and `-Z`, clear span `>= 1.60m`)
 * - Central DRY recessed forged-iron slag crucible basin
 *   (`fluidContainers: [{ initialMass: 0, dryShell: true, forbidStaticWater: true }]`,
 *    glowing recessed `emissive_rune` ember coils visible beneath iron grate bars — ZERO static magma!)
 * - Four monumental horned basalt & glossy-obsidian temple pillars with brass collars
 *   and tattered crimson ritual banners
 * - Heavy twin-gabled obsidian frame supporting a riveted forged-iron crucible hoist arch,
 *   central pulley drum, hanging iron chain hook, and twin brass-capped exhaust chimneys (5.80m)
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  VOXEL_SIZE_METERS,
  clamp,
  drawBeam6,
  drawEmberBrazier,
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

export const entryId = 'cnd_obsidian_crucible_forge_temple';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'cinder_charred_thicket';
export const ATLAS_BELT_ID = 'copper_uplands';
export const POLITY_ID = 'cinder_abyss_cult';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'glaze',
  'tile',
  'forged_metal',
  'iron',
  'brass',
  'fabric',
  'soil',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'cnd_obsidian_slag_crucible_dry',
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
    shape: 'octagonal_forged_iron_slag_crucible',
    floorY: 1.15,
    rimY: 1.85,
    centerMeters: Object.freeze({ x: 0, y: 1.5, z: 0 }),
  }),
]);

function buildGrid() {
  const dimX = 144;
  const dimY = 124;
  const dimZ = 124;
  const cx = 72;
  const cz = 62;

  // Exact bounds aligned to 2x2x2 LOD1 bins:
  // x: [4..139] = 136 vox = 6.80m, y: [0..115] = 116 vox = 5.80m, z: [4..119] = 116 vox = 5.80m
  const xMin = 4;
  const xMax = 139;
  const zMin = 4;
  const zMax = 119;
  const yMax = 115;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });
  const p = makeCinderPalettes(211);

  // ---------------------------------------------------------------------------
  // 1. Volcanic Ash Apron & Stepped Obsidian Ziggurat Terraces (y = 0..19)
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const nx = Math.abs(dx) / 63;
      const nz = Math.abs(dz) / 53;
      const keepToe = (Math.abs(dx) >= 62 && Math.abs(dz) <= 7) || (Math.abs(dz) >= 52 && Math.abs(dx) <= 7);
      if (Math.max(nx, nz, (nx + nz) * 0.65) > 1.03 && !keepToe) continue;
      const inStairs = Math.abs(dx) <= 21 && Math.abs(dz) >= 36;
      const isSoil = !inStairs && (Math.abs(dx) >= 56 || Math.abs(dz) >= 46) && hash2(x >> 1, z >> 1, 219) > 0.25;
      g.set(x, 0, z, isSoil ? p.ashSoil(x, 0, z) : p.basaltXZ(x, 0, z), isSoil ? 'soil' : 'stone');
      g.set(x, 1, z, isSoil ? p.ashSoil(x, 1, z) : p.basaltXZ(x, 1, z), isSoil ? 'soil' : 'stone');
    }
  }
  pinVolcanicFootprint(g, xMin, xMax, zMin, zMax, cx, cz, p.basaltRaw, 'stone');

  // Three stepped concentric temple terraces (y=2..7, y=8..13, y=14..19 -> deck at 1.00m!)
  const deckY = 19;
  const tiers = [
    { hx: 58, hz: 47, y0: 2, y1: 7, mat: 'stone', fn: p.basaltXZ },
    { hx: 52, hz: 42, y0: 8, y1: 13, mat: 'ashlar', fn: p.ashlarDark },
    { hx: 46, hz: 37, y0: 14, y1: deckY, mat: 'glaze', fn: p.obsidianGloss },
  ];
  for (const tier of tiers) {
    for (let z = cz - tier.hz; z <= cz + tier.hz; z += 1) {
      for (let x = cx - tier.hx; x <= cx + tier.hx; x += 1) {
        const ax = Math.abs(x - cx);
        const az = Math.abs(z - cz);
        if (ax + az > tier.hx + tier.hz - 9) continue; // chamfered corners
        for (let y = tier.y0; y <= tier.y1; y += 1) {
          const isRim = y === tier.y1 && (ax >= tier.hx - 1 || az >= tier.hz - 1 || ax + az >= tier.hx + tier.hz - 10);
          if (isRim) {
            g.set(x, y, z, p.brassTarnished(x, y, z), 'brass');
          } else {
            g.set(x, y, z, tier.fn(x, y, z), tier.mat);
          }
        }
      }
    }
  }

  // Broad ceremonial obsidian staircases on both front (+Z) and rear (-Z) (34 vox = 1.70m wide!)
  for (const dir of [1, -1]) {
    for (let s = 0; s < 3; s += 1) {
      const z0 = cz + dir * (37 + (2 - s) * 5);
      const z1 = cz + dir * (37 + (3 - s) * 5 - 1);
      const zLo = Math.min(z0, z1);
      const zHi = Math.max(z0, z1);
      const topY = 7 + s * 6;
      g.box(cx - 17, 2, zLo, cx + 17, topY, zHi, p.obsidianGloss, 'glaze');
      // Brass riser edge inlay
      g.box(cx - 17, topY, zLo, cx + 17, topY, zLo + (dir > 0 ? 0 : 0), p.brassTarnished, 'brass');
      // Heavy stepped cheek balustrades
      g.box(cx - 21, 2, zLo, cx - 18, topY + 3, zHi, p.basaltRaw, 'stone');
      g.box(cx + 18, 2, zLo, cx + 21, topY + 3, zHi, p.basaltRaw, 'stone');
    }
  }

  // Decorative fractured basalt columns anchoring outer ziggurat flanks
  for (const [ox, oz, h, r] of [
    [-58, 30, 18, 6.2], [58, 30, 19, 6.2], [-58, -30, 17, 6.2], [58, -30, 20, 6.2],
    [-62, 10, 13, 5.0], [62, 10, 14, 5.0], [-62, -10, 14, 5.0], [62, -10, 13, 5.0],
  ]) {
    drawHexBasaltColumn(g, cx + ox, cz + oz, 1, h, r, p.basaltRaw, 'stone', ox < 0 ? 0.1 : -0.1, 0.06);
  }

  // Inlaid brass ritual sun-ring on upper obsidian floor around the dry crucible
  for (let z = cz - 28; z <= cz + 28; z += 1) {
    for (let x = cx - 28; x <= cx + 28; x += 1) {
      const r = Math.hypot(x - cx, z - cz);
      if (r >= 24.5 && r <= 26.2) {
        g.set(x, deckY, z, p.brassTarnished(x, deckY, z), 'brass');
      } else if (Math.abs(x - cx) <= 1 || Math.abs(z - cz) <= 1) {
        if (r >= 18 && r <= 25) {
          g.set(x, deckY, z, p.emberGlow(x, deckY, z, 0.72), 'emissive_rune');
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Central DRY Recessed Forged-Iron Slag Crucible Basin (y = 20..36)
  //    Glowing ember coils BENEATH iron grate floor; EMPTY DRY cavity above!
  // ---------------------------------------------------------------------------
  // Solid basalt hearth plinth ring seated at y = 20..21
  for (let dz = -19; dz <= 19; dz += 1) {
    for (let dx = -19; dx <= 19; dx += 1) {
      const d = octNorm(dx, dz, 18.5);
      if (d > 1.0) continue;
      g.set(cx + dx, 20, cz + dz, p.basaltRaw(cx + dx, 20, cz + dz), 'stone');
      // Glowing recessed ember coils laid into hearth floor (ZERO static magma!)
      const r = Math.hypot(dx, dz);
      const isCoil = (r >= 3.5 && r <= 5.5) || (r >= 8.5 && r <= 10.6) || (r >= 12.6 && r <= 14.2 && ((Math.abs(dx) + Math.abs(dz)) % 4 < 2));
      if (isCoil) {
        g.set(cx + dx, 21, cz + dz, p.emberGlow(cx + dx, 21, cz + dz, 0.96), 'emissive_rune');
      } else {
        g.set(cx + dx, 21, cz + dz, p.forgedIron(cx + dx, 21, cz + dz), 'forged_metal');
      }
    }
  }
  // Perforated iron grate floor at y = 22 (1.15m) spanning over ember coils
  for (let dz = -15; dz <= 15; dz += 1) {
    for (let dx = -15; dx <= 15; dx += 1) {
      if (octNorm(dx, dz, 14.5) > 1.0) continue;
      const isBar = (Math.abs(dx) % 4 <= 1) || (Math.abs(dz) % 4 <= 1);
      if (isBar) {
        g.set(cx + dx, 22, cz + dz, p.ironCharred(cx + dx, 22, cz + dz), 'iron');
      }
    }
  }
  // Flared octagonal forged-iron crucible bowl walls (y = 22..36 -> rimY = 1.85m, COMPLETELY DRY inside!)
  for (let y = 22; y <= 36; y += 1) {
    const t = (y - 22) / 14;
    const outerR = 16.0 + t * 3.8;
    const innerR = outerR - 3.0;
    const isBand = (y === 24 || y === 30 || y === 35 || y === 36);
    for (let dz = -21; dz <= 21; dz += 1) {
      for (let dx = -21; dx <= 21; dx += 1) {
        const ho = octNorm(dx, dz, outerR);
        if (ho > 1.0) continue;
        const hi = octNorm(dx, dz, innerR);
        if (hi >= 1.0) {
          if (y === 36 && ho > 0.9 && ho <= 0.97) {
            g.set(cx + dx, y, cz + dz, p.brassTarnished(cx + dx, y, cz + dz), 'brass');
          } else if (isBand && (Math.abs(dx) + Math.abs(dz)) % 5 === 0) {
            g.set(cx + dx, y, cz + dz, p.brassTarnished(cx + dx, y, cz + dz), 'brass');
          } else {
            const mat = y % 2 === 0 ? 'forged_metal' : 'iron';
            g.set(cx + dx, y, cz + dz, mat === 'iron' ? p.ironCharred(cx + dx, y, cz + dz) : p.forgedIron(cx + dx, y, cz + dz), mat);
          }
        }
      }
    }
  }
  // Heavy crucible foundry trunnion lugs & pouring spouts on -X / +X
  for (const sx of [-1, 1]) {
    g.box(cx + sx * 19, 27, cz - 5, cx + sx * 24, 33, cz + 5, p.forgedIron, 'forged_metal');
    g.box(cx + sx * 22, 29, cz - 3, cx + sx * 25, 31, cz + 3, p.brassTarnished, 'brass');
    // Slag pouring spout notch rim (dry hollow U-channel)
    g.box(cx + sx * 17, 33, cz - 4, cx + sx * 23, 36, cz + 4, p.ironCharred, 'iron');
    g.clearBox(cx + sx * 16, 35, cz - 2, cx + sx * 24, 37, cz + 2);
  }
  // Grounded hearth ribs cradling crucible bowl corners down to deck
  for (const [ox, oz] of [[-15, -15], [15, -15], [-15, 15], [15, 15]]) {
    drawBeam6(g, cx + ox, deckY + 1, cz + oz, cx + Math.sign(ox) * 14, 27, cz + Math.sign(oz) * 14, p.basaltRaw, 'stone', 2, 1, 2);
  }

  // ---------------------------------------------------------------------------
  // 3. Four Monumental Horned Basalt & Obsidian Pillars (y = 20..88)
  // ---------------------------------------------------------------------------
  const pilX = 36;
  const pilZ = 27;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const px = cx + sx * pilX;
      const pz = cz + sz * pilZ;
      // Stepped base plinth
      g.box(px - 7, deckY + 1, pz - 7, px + 7, deckY + 6, pz + 7, p.ashlarDark, 'ashlar');
      g.box(px - 6, deckY + 7, pz - 6, px + 6, deckY + 8, pz + 6, p.brassTarnished, 'brass');
      // Tapered faceted obsidian-core & basalt-ribbed shaft
      for (let y = deckY + 9; y <= 80; y += 1) {
        const t = clamp((y - 28) / 52, 0, 1);
        const r = 5.4 - t * 1.1;
        for (let dz = -6; dz <= 6; dz += 1) {
          for (let dx = -6; dx <= 6; dx += 1) {
            if (octNorm(dx, dz, r) > 1.0) continue;
            const isCornerRib = Math.abs(dx) >= Math.floor(r - 1) && Math.abs(dz) >= Math.floor(r - 1);
            const isIronBand = (y === 42 || y === 43 || y === 62 || y === 63 || y === 78 || y === 79);
            if (isIronBand) {
              g.set(px + dx, y, pz + dz, p.forgedIron(px + dx, y, pz + dz), 'forged_metal');
            } else if (isCornerRib) {
              g.set(px + dx, y, pz + dz, p.basaltStone(px + dx, y, pz + dz), 'stone');
            } else {
              g.set(px + dx, y, pz + dz, p.obsidianGloss(px + dx, y, pz + dz), 'glaze');
            }
          }
        }
        // Embedded vertical glowing rune vein on inward-facing side
        if (y >= 34 && y <= 72 && y % 2 === 0) {
          g.set(px - sx * 4, y, pz, p.emberGlow(px - sx * 4, y, pz, 0.85), 'emissive_rune');
        }
      }
      // Brass capital collar
      g.box(px - 6, 80, pz - 6, px + 6, 82, pz + 6, p.brassTarnished, 'brass');
      // Sweeping outward horned basalt & forged-iron finial horns!
      drawPolylineTapered6(
        g,
        [
          [px + sx * 3, 81, pz + sz * 2],
          [px + sx * 10, 88, pz + sz * 6],
          [px + sx * 13, 98, pz + sz * 8],
          [px + sx * 10, 106, pz + sz * 6],
        ],
        [2.6, 2.1, 1.5, 1.0],
        p.forgedIron,
        'forged_metal'
      );
      // Secondary jagged stepped obsidian & brass horn cap
      g.box(px - 4, 83, pz - 4, px + 4, 87, pz + 4, p.obsidianGloss, 'glaze');
      g.box(px - 3, 88, pz - 3, px + 3, 89, pz + 3, p.forgedIron, 'forged_metal');
      g.box(px - 1, 90, pz - 1, px + 1, 91, pz + 1, p.brassTarnished, 'brass');

      // Tattered crimson cult ritual banners hung outward on front/rear pillars!
      drawTatteredBannerZ(
        g,
        px,
        pz + sz * 5,
        sz,
        74,
        24,
        4,
        p.crimsonCloth,
        p.goldTrim,
        p.forgedIron,
        p.brassTarnished,
        sx * 7 + sz * 19 + 40
      );
    }
  }

  // Grounded corner ember braziers on the lower ziggurat front & rear terraces
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      drawEmberBrazier(
        g,
        cx + sx * 42,
        deckY + 1,
        cz + sz * 32,
        3,
        p.ironCharred,
        p.forgedIron,
        p.brassTarnished,
        p.emberGlow,
        false
      );
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Side Obsidian Temple Gables & Brass-Capped Exhaust Chimneys
  // ---------------------------------------------------------------------------
  for (const sx of [-1, 1]) {
    const gx = cx + sx * pilX;
    // Heavy overhead longitudinal side tie-beams connecting front/rear pillars
    g.box(gx - 5, 76, cz - pilZ - 4, gx + 5, 84, cz + pilZ + 4, p.obsidianGloss, 'glaze');
    g.box(gx - 6, 83, cz - pilZ - 5, gx + 6, 85, cz + pilZ + 5, p.slateTile, 'tile');
    // Twin sloped obsidian roof wings framing the central hoist arch bay
    for (let step = 0; step < 11; step += 1) {
      const y = 85 + step;
      const hz = pilZ + 4 - step * 2;
      g.box(gx - 5, y, cz - hz, gx + 5, y, cz + hz, step % 2 === 0 ? p.slateTile : p.obsidianGloss, step % 2 === 0 ? 'tile' : 'glaze');
    }
    // Side brass-capped forge exhaust chimney flues flanking the hoist arch!
    const fx = cx + sx * 48;
    g.box(fx - 5, deckY + 1, cz - 7, fx + 5, 92, cz + 7, p.ashlarDark, 'ashlar');
    g.box(fx - 6, 70, cz - 8, fx + 6, 72, cz + 8, p.forgedIron, 'forged_metal');
    g.box(fx - 6, 92, cz - 8, fx + 6, 96, cz + 8, p.forgedIron, 'forged_metal');
    g.box(fx - 5, 97, cz - 7, fx + 5, 99, cz + 7, p.brassTarnished, 'brass');
    // Recessed vertical glowing heat vent slits facing outward
    g.box(fx + sx * 5, 34, cz - 2, fx + sx * 5, 62, cz + 2, (x, y, z) => p.emberGlow(x, y, z, 0.8), 'emissive_rune');
    // Tie flue straight back into side pillar beam
    drawBeam6(g, fx - sx * 3, 78, cz - 3, gx, 78, cz - 3, p.forgedIron, 'forged_metal', 1, 2, 6);
  }

  // ---------------------------------------------------------------------------
  // 5. Overhead Monumental Riveted Iron Hoist Arch & Suspended Crucible Hook (y = 78..115)
  // ---------------------------------------------------------------------------
  const archSpanX = pilX + 2;
  for (let x = cx - archSpanX; x <= cx + archSpanX; x += 1) {
    const s = clamp(Math.abs(x - cx) / archSpanX, 0, 1);
    const archY = Math.round(80 + Math.sqrt(Math.max(0, 1 - s * s)) * 28); // crowns at y = 108!
    // Twin parallel riveted I-beam arch ribs
    for (const oz of [-9, 9]) {
      g.box(x, archY - 3, cz + oz - 2, x, archY + 2, cz + oz + 2, p.forgedIron, 'forged_metal');
      if (Math.abs(x - cx) % 6 === 0) {
        g.box(x, archY - 1, cz + oz - 3, x, archY, cz + oz + 3, p.brassTarnished, 'brass');
      }
      // Subtle glowing rune underside strip along main hoist arch
      if (s < 0.72 && Math.abs(x - cx) % 3 === 0) {
        g.set(x, archY - 4, cz + oz, p.emberGlow(x, archY - 4, cz + oz, 0.9), 'emissive_rune');
      }
    }
    // Cross-bracing struts linking twin hoist ribs every 9 voxels
    if (Math.abs(x - cx) % 9 === 0) {
      g.box(x - 1, archY - 1, cz - 8, x + 1, archY + 1, cz + 8, p.ironCharred, 'iron');
    }
  }
  // Monumental central iron hoist keystone, pulley winch drum & horned temple crown hitting exact yMax = 115 (5.80m!)
  g.box(cx - 8, 102, cz - 12, cx + 8, 109, cz + 12, p.forgedIron, 'forged_metal');
  g.box(cx - 7, 106, cz - 11, cx + 7, 108, cz + 11, p.brassTarnished, 'brass');
  g.box(cx - 5, 110, cz - 6, cx + 5, 112, cz + 6, p.obsidianGloss, 'glaze');
  // 2x2-minimum thick crown finial hitting exact yMax = 115 (5.80m!)
  g.box(cx - 3, 112, cz - 3, cx + 2, 113, cz + 2, p.brassTarnished, 'brass');
  g.box(cx - 2, 113, cz - 2, cx + 1, yMax, cz + 1, p.forgedIron, 'forged_metal');
  // Twin glowing beacon eyes flanking hoist arch crown
  for (const dir of [1, -1]) {
    g.box(cx - 2, 104, cz + dir * 13, cx + 2, 107, cz + dir * 13, (x, y, z) => p.emberGlow(x, y, z, 0.95), 'emissive_rune');
  }

  // Thick 2-vox forged-iron hoist chain & crucible grapple hook hanging from drum (y = 102 down to 60)
  // Completely clear above the dry crucible bowl (rim y = 36 -> 24 vox = 1.20m dramatic void!)
  g.box(cx - 1, 68, cz - 1, cx, 102, cz, p.ironCharred, 'iron');
  // Chain link rings every 6 voxels
  for (let ly = 72; ly <= 96; ly += 6) {
    g.box(cx - 2, ly, cz - 2, cx + 1, ly + 1, cz + 1, p.forgedIron, 'forged_metal');
  }
  // Spreader yoke crossbar & curved grapple tongs
  g.box(cx - 9, 66, cz - 1, cx + 8, 68, cz + 1, p.forgedIron, 'forged_metal');
  g.box(cx - 2, 65, cz - 2, cx + 1, 69, cz + 2, p.brassTarnished, 'brass');
  for (const sx of [-1, 1]) {
    drawPolylineTapered6(
      g,
      [
        [cx + sx * 8, 67, cz],
        [cx + sx * 10, 61, cz],
        [cx + sx * 6, 56, cz],
      ],
      [1.2, 1.1, 0.9],
      p.ironCharred,
      'iron'
    );
  }

  return g;
}

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: `span_${entryId}_lower_terrace`,
    minX: -2.8,
    maxX: 2.8,
    minZ: -2.3,
    maxZ: 2.3,
    topY: 0.4,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'stone',
  }),
  Object.freeze({
    id: `span_${entryId}_obsidian_deck`,
    minX: -2.2,
    maxX: 2.2,
    minZ: -1.8,
    maxZ: 1.8,
    topY: 1.0,
    bottomY: 0.7,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'glaze',
  }),
  Object.freeze({
    id: `span_${entryId}_dry_crucible_floor`,
    minX: -0.65,
    maxX: 0.65,
    minZ: -0.65,
    maxZ: 0.65,
    topY: 1.15,
    bottomY: 1.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'iron',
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
    fluidContainers,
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
  name: '黑曜石坩埚熔炉神殿',
  nameEn: 'Obsidian Crucible Forge Temple',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  forbidStaticWater,
  fluidContainers,
  surfaceSpans: SURFACE_SPANS,
  buildVisual,
  build,
});

export default entry;
