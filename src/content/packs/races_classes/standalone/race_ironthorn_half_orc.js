/**
 * @file src/content/packs/races_classes/standalone/race_ironthorn_half_orc.js
 * Standalone Tier C (0.010m) Rev C3 Modular V2 playable race module:
 * Ironthorn March Half-Orc (`c2_rc_race_ironthorn_half_orc`, ref `c7_face_half_orc`).
 *
 * Pure JS, zero `three` imports, zero top-level build calls, zero `matte_voxel`
 * (100% canonical semantic materials), broad athletic trapezius/neck blend,
 * sculpted square jaw with lower ivory canine tusks (`scale`), and symmetric LOD0/LOD1 eyes.
 */

import {
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  HUMANOID_MATERIAL_KEYS as _MOD_MATERIAL_KEYS,
  VOXEL_SIZE_METERS as _MOD_VOXEL_SIZE_METERS,
  assembleModularRace,
  createModularRaceContracts,
  createStyleVariants,
} from '../modular_parts/_modular_race_runtime.js';

export const PACK_ID = 'pack_c2_races_classes_builds';
export const ASSET_ID = 'c2_rc_race_ironthorn_half_orc';
export const VOXEL_SIZE_METERS = _MOD_VOXEL_SIZE_METERS;

const CANONICAL_MATERIAL_REMAP = Object.freeze({
  woven_cloth: 'fabric',
  silk_trim: 'silk',
  tanned_leather: 'leather',
  hair_strand: 'fur',
  forged_metal: 'forged_metal',
  matte_voxel: 'stone',
  fur: 'fur',
  brass_metal: 'brass',
  bone_horn: 'scale',
  wood_bow: 'timber',
  glaze_gem: 'glaze',
  linen_cloth: 'fabric',
});

const CANONICAL_MATERIAL_KEYS = Object.freeze(
  _MOD_MATERIAL_KEYS.map((k) => CANONICAL_MATERIAL_REMAP[k] ?? k)
);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'humanoid',
  archetype: 'agile_biped',
  intelligenceTier: 'High',
  dignityTier: 'MischievousSocial',
});

export const ASSET_META = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: 'Ironthorn March Half-Orc',
  nameZh: '铁荆边塞半兽人裔',
  referenceFaceId: 'c7_face_half_orc',
  tier: 'C',
  revision: 'Rev C3 Modular V2',
  voxelSizeMeters: VOXEL_SIZE_METERS,
  sizeTier: 'medium',
  statureMeters: 1.98,
  footPlaneY: 0,
  hasWeldedGear: false,
  modularV2: true,
  speciesTaxonomy: SPECIES_TAXONOMY,
  tags: Object.freeze(['race', 'half_orc', 'ironthorn', 'medium', 'standalone', 'rev_c3']),
});

function canonicalizeGridMaterials(grid) {
  const keys = grid.materialKeys;
  const matteId = (grid._matIndexByKey?.get('matte_voxel') ?? 6);
  const skinId = (grid._matIndexByKey?.get('skin_living') ?? 32);
  const cells = grid.cells;
  for (let i = 0; i < cells.length; i += 1) {
    const v = cells[i];
    if (v === 0) continue;
    const mid = v >>> 24;
    if (mid === 0 || mid === matteId) {
      cells[i] = ((skinId << 24) | (v & 0x00ffffff)) >>> 0;
    }
  }
  for (let i = 0; i < keys.length; i += 1) {
    const next = CANONICAL_MATERIAL_REMAP[keys[i]];
    if (next) keys[i] = next;
  }
  if (grid._matIndexByKey instanceof Map) {
    grid._matIndexByKey.clear();
    for (let i = 0; i < keys.length; i += 1) {
      if (!grid._matIndexByKey.has(keys[i])) {
        grid._matIndexByKey.set(keys[i], i + 1);
      }
    }
  }
}

function refineSymmetricHalfOrcEyes(grid, irisHex, skinToneHex) {
  const cx = Math.floor(grid.dimX / 2);
  const corneaId = grid._matIndexByKey?.get('eye_cornea') ?? 30;
  const lidId = grid._matIndexByKey?.get('eyelid_skin') ?? 31;

  let minY = grid.dimY;
  let maxY = -1;
  let maxZ = -1;
  for (let y = Math.floor(grid.dimY * 0.65); y < grid.dimY; y += 1) {
    for (let z = Math.floor(grid.dimZ * 0.5); z < grid.dimZ; z += 1) {
      for (let x = cx - 8; x <= cx + 8; x += 1) {
        if (((grid.get(x, y, z) >>> 24) & 0xff) === corneaId) {
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  if (maxY < minY || maxZ < 2) return;

  const yBot = minY;
  const yTop = maxY;
  const corneaZ = maxZ;
  const fz = corneaZ + 1;
  const rowOpen = (y, gx) => ((grid.get(cx + gx, y, corneaZ) >>> 24) & 0xff) === corneaId;

  const sclera = 0xe8e0cf;
  const scleraShade = 0xc9c0ae;
  const pupil = 0x151314;
  const irisVivid = irisHex;
  const irisBright = lerpColorHex(irisHex, 0xffd166, 0.38);
  const catchlight = lerpColorHex(irisHex, 0xfff5d6, 0.65);
  const upperLid = lerpColorHex(shadeColorHex(skinToneHex, 0.65), 0x161412, 0.68);
  const lowerLid = lerpColorHex(skinToneHex, shadeColorHex(skinToneHex, 0.78), 0.45);
  const wingCol = 0x1b1a16;

  for (const sgn of [-1, 1]) {
    // Radially mirrored columns so LOD0 & LOD1 (downsample(2) hitting zEven = corneaZ - 1!) are 100% symmetric!
    const cols = sgn < 0
      ? [
          { gx: -5, kind: 'sclera' },
          { gx: -4, kind: 'outerIris' },
          { gx: -3, kind: 'innerIris' },
          { gx: -2, kind: 'sclera' },
        ]
      : [
          { gx: 2, kind: 'sclera' },
          { gx: 3, kind: 'innerIris' },
          { gx: 4, kind: 'outerIris' },
          { gx: 5, kind: 'sclera' },
        ];

    for (const c of cols) {
      const ix = cx + c.gx;
      if (rowOpen(yBot, c.gx)) {
        const frontCol = c.kind === 'sclera' ? sclera : c.kind === 'outerIris' ? irisBright : irisVivid;
        const backCol = c.kind === 'sclera' ? sclera : irisBright;
        grid.set(ix, yBot, corneaZ, frontCol, 'eye_cornea');
        grid.set(ix, yBot, corneaZ - 1, backCol, 'eye_cornea');
      }
      if (rowOpen(yTop, c.gx)) {
        const frontCol = c.kind === 'sclera' ? scleraShade : c.kind === 'outerIris' ? catchlight : pupil;
        const backCol = c.kind === 'sclera' ? scleraShade : irisBright;
        grid.set(ix, yTop, corneaZ, frontCol, 'eye_cornea');
        grid.set(ix, yTop, corneaZ - 1, backCol, 'eye_cornea');
      }
    }

    for (let k = 2; k <= 5; k += 1) {
      const ix = cx + sgn * k;
      if (((grid.get(ix, yTop + 1, fz) >>> 24) & 0xff) === lidId) {
        grid.set(ix, yTop + 1, fz, upperLid, 'eyelid_skin');
      }
      if (((grid.get(ix, yBot - 1, fz) >>> 24) & 0xff) === lidId) {
        grid.set(ix, yBot - 1, fz, lowerLid, 'eyelid_skin');
      }
    }
    grid.set(cx + sgn * 6, yTop + 1, fz, wingCol, 'eyelid_skin');
  }
}

function sculptIronthornHalfOrcParts(brush, lm, info) {
  const {
    grid,
    isBaseBody,
    skinToneHex = 0x768d68,
    eyeIrisHex = 0xf59e0b,
    tunicHex = 0x3b414c,
    trimHex = 0xa82020,
  } = info || {};
  if (!grid) return { floatingAccentParts: [] };

  const cx = Math.floor(grid.dimX / 2);
  const cz = Math.floor(grid.dimZ / 2);
  const vs = grid.voxelSizeMeters || 0.01;
  const matSet = new Set(grid.materialKeys || []);
  const clothMat = isBaseBody ? 'skin_living' : (matSet.has('woven_cloth') ? 'woven_cloth' : 'fabric');
  const skinMatId = grid._matIndexByKey?.get('skin_living') ?? 32;
  const hornMatId = grid._matIndexByKey?.get('bone_horn') ?? 9;
  const clothMatId = grid._matIndexByKey?.get('woven_cloth') ?? 1;
  const leatherMatId = grid._matIndexByKey?.get('tanned_leather') ?? 3;

  const baseCol = isBaseBody ? skinToneHex : tunicHex;
  const shadeCol = lerpColorHex(baseCol, 0x000000, 0.18);
  const hiCol = lerpColorHex(baseCol, 0xffffff, 0.08);
  const skinHi = lerpColorHex(skinToneHex, 0xa8be91, 0.34);
  const skinWarm = shadeColorHex(skinToneHex, 0.85, 0.05);
  const skinShadow = shadeColorHex(skinToneHex, 0.68, -0.04);
  const scarHex = lerpColorHex(skinToneHex, 0xb8ad93, 0.44);
  const lipHex = shadeColorHex(skinToneHex, 0.62, -0.02);
  const tuskRoot = 0xcfc2a4;
  const tuskMid = 0xe9e1cd;
  const tuskTip = 0xf7f2e4;

  // 1. Broad Athletic Half-Orc Trapezius-to-Deltoid Sweep (removes protruding boxy outer shoulder knobs)
  const clavY = Math.round((lm?.clavicleY ?? 1.617) / vs);
  const shX = Math.round((lm?.arm?.shoulder?.[0] ?? 0.276) / vs);
  const zCenter = Math.round((lm?.arm?.shoulder?.[2] ?? -0.013) / vs);
  const scanTop = clavY + 4;
  const scanBot = clavY - 22;

  for (const sgn of [-1, 1]) {
    for (let dx = 11; dx <= shX + 7; dx += 1) {
      const ix = cx + sgn * dx;
      if (ix < 0 || ix >= grid.dimX) continue;
      for (let dz = -11; dz <= 11; dz += 1) {
        const iz = cz + dz;
        if (iz < 0 || iz >= grid.dimZ) continue;
        let topY = -1;
        for (let y = scanTop; y >= scanBot; y -= 1) {
          if (grid.isSolid(ix, y, iz)) { topY = y; break; }
        }
        if (topY < scanBot + 1 || topY > clavY + 1) continue;

        const zOff = dz - zCenter;
        const zDrop = 0.042 * zOff * zOff;
        let targetY;
        if (dx <= 23) {
          targetY = (clavY - 3.0) - 0.44 * (dx - 11);
        } else {
          const d = dx - 23;
          targetY = (clavY - 8.28) - 0.56 * d - 0.072 * d * d;
        }
        const maxY = Math.round(targetY - zDrop);

        if (topY > maxY) {
          for (let y = maxY + 1; y <= topY; y += 1) {
            const packed = grid.get(ix, y, iz);
            const mid = packed >>> 24;
            const mkey = grid.materialKeys?.[mid - 1];
            if (y >= clavY && (mkey === 'skin_living' || mkey === 'hair_strand') && !isBaseBody) continue;
            grid.clear(ix, y, iz);
          }
        } else if (topY < maxY && dx >= 14 && dx <= 25 && Math.abs(zOff) <= 5 && topY >= clavY - 11) {
          const sample = grid.get(ix, topY, iz) & 0xffffff;
          const fillCol = sample ? lerpColorHex(sample, baseCol, 0.22) : ((dx + dz) % 3 === 0 ? hiCol : baseCol);
          for (let y = topY + 1; y <= maxY; y += 1) {
            if (!grid.isSolid(ix, y, iz)) {
              grid.set(ix, y, iz, y === maxY ? shadeCol : fillCol, clothMat);
            }
          }
        }
      }
    }
  }

  // 2. Thick Muscular Neck-to-Trapezius Blend (eliminates thin-peg neck on 1.98m stout half-orc!)
  // Stays strictly within inner collar/neck zone (rx <= 0.088m near base -> 0.068m at skull) so zero garment clash!
  const chinY = lm.chinY ?? 1.689;
  const neckY0 = Math.round((lm.clavicleY - 0.020) / vs);
  const neckY1 = Math.round((chinY + 0.012) / vs);
  for (let iy = neckY0; iy <= neckY1; iy += 1) {
    const t = (iy - neckY0) / Math.max(1, neckY1 - neckY0);
    // Broad powerful trapezius base flaring smoothly up into thick athletic neck column
    const rx = (0.094 * (1 - t) * (1 - t) + 0.067 * (1 - (1 - t) * (1 - t))) / vs;
    const rzF = (0.062 - t * 0.005) / vs;
    const rzB = (0.072 - t * 0.012) / vs;
    const czOff = (-0.010 + t * 0.012) / vs;
    for (let dz = Math.floor(-rzB - 1); dz <= Math.ceil(rzF + 1); dz += 1) {
      const nz = dz >= 0 ? dz / Math.max(1, rzF) : dz / Math.max(1, rzB);
      for (let dx = Math.floor(-rx - 1); dx <= Math.ceil(rx + 1); dx += 1) {
        const nx = dx / Math.max(1, rx);
        if (nx * nx + nz * nz > 1.0) continue;
        const ix = cx + dx;
        const iz = Math.round(cz + czOff + dz);
        if (!grid.inBounds(ix, iy, iz)) continue;
        // Preserve existing collar/tunic cloth in lower neck region
        if (iy <= clavY - 1 && grid.isSolid(ix, iy, iz) && ((grid.get(ix, iy, iz) >>> 24) & 0xff) === clothMatId) {
          continue;
        }
        if (grid.isSolid(ix, iy, iz)) continue;
        const isTendon = Math.abs(dx) >= 3 && Math.abs(dx) <= 5 && dz > 1;
        const col = t > 0.78 ? skinShadow : isTendon ? skinHi : (dz < -2 ? skinWarm : skinToneHex);
        grid.set(ix, iy, iz, col, 'skin_living');
      }
    }
  }

  // 3. Re-sculpt Authentic Lower Ivory Canine Tusks at Outer Lip Corners (replaces center buck-teeth!)
  const headH = Math.max(0.18, lm.headCrownY - chinY);
  const eyeY = chinY + 0.4583 * headH;
  const eyeRowV = Math.round(eyeY / vs);
  const mouthY = eyeRowV - 7;
  const fzV = Math.round((lm.faceFrontZ ?? 0.109) / vs);

  // Clear central orc_tusk_ear_01 buck-tooth voxels (gx in -2..2 near mouth)
  for (let iy = mouthY - 4; iy <= mouthY + 4; iy += 1) {
    for (let iz = cz + fzV - 2; iz <= cz + fzV + 4; iz += 1) {
      for (let gx = -4; gx <= 4; gx += 1) {
        const ix = cx + gx;
        if (!grid.inBounds(ix, iy, iz)) continue;
        if (((grid.get(ix, iy, iz) >>> 24) & 0xff) === hornMatId) {
          grid.clear(ix, iy, iz);
        }
      }
    }
  }

  // Find true front surface Z at mouth height for flush canine tusk rooting
  let mouthSurfZ = cz + fzV;
  for (let z = cz + fzV + 3; z >= cz + fzV - 3; z -= 1) {
    if (grid.isSolid(cx, mouthY, z)) {
      mouthSurfZ = z;
      break;
    }
  }

  // Clean olive-shaded neutral lip line strictly 1v tall (zero pink/red gum bleed, clean jaw below!)
  for (let gx = -3; gx <= 3; gx += 1) {
    const ix = cx + gx;
    if (grid.isSolid(ix, mouthY, mouthSurfZ)) {
      grid.set(ix, mouthY, mouthSurfZ, Math.abs(gx) === 3 ? skinShadow : lipHex, 'skin_living');
    }
    // Clean chin skin right beneath lip
    if (grid.isSolid(ix, mouthY - 1, mouthSurfZ)) {
      grid.set(ix, mouthY - 1, mouthSurfZ, skinWarm, 'skin_living');
    }
  }

  // Bilateral sturdy upturned lower canine ivory tusks emerging cleanly at outer mouth corners (gx = +/-3)
  for (const sgn of [-1, 1]) {
    const baseX = cx + sgn * 3;
    const innerX = cx + sgn * 2;
    // Root solidly into lower jaw & outer mouth corner (3v proportional canine, canonical 'scale' via bone_horn)
    grid.set(baseX, mouthY - 1, mouthSurfZ, tuskRoot, 'bone_horn');
    grid.set(baseX, mouthY - 1, mouthSurfZ + 1, tuskRoot, 'bone_horn');
    grid.set(baseX, mouthY, mouthSurfZ, tuskMid, 'bone_horn');
    grid.set(baseX, mouthY, mouthSurfZ + 1, tuskMid, 'bone_horn');
    grid.set(baseX, mouthY + 1, mouthSurfZ + 1, tuskTip, 'bone_horn');
    // Subtle lower-lip socket wrap adjacent to root
    if (grid.isSolid(innerX, mouthY - 1, mouthSurfZ)) {
      grid.set(innerX, mouthY - 1, mouthSurfZ, skinShadow, 'skin_living');
    }
  }

  // 4. Weathered Battle-Hardened Skin Shading, Subtle Jaw Stubble & Forearm/Hand Muscle Definition
  for (let y = 70; y < grid.dimY; y += 1) {
    const wy = y * vs;
    for (let z = 0; z < grid.dimZ; z += 1) {
      const wz = (z - cz) * vs;
      for (let x = 0; x < grid.dimX; x += 1) {
        const v = grid.get(x, y, z);
        if (((v >>> 24) & 0xff) !== skinMatId) continue;
        const gx = x - cx;
        const wx = gx * vs;

        if (wy >= chinY && wy <= lm.headCrownY) {
          // Subtle weathered jaw stubble tone along lower jawbone (never a chunky black mask!)
          if (y <= mouthY - 1 && z >= cz + fzV - 5) {
            const jawFactor = y <= mouthY - 3 ? 0.24 : 0.14;
            grid.set(x, y, z, lerpColorHex(v & 0xffffff, 0x3f4c38, jawFactor), 'skin_living');
          } else if (Math.abs(gx) >= 4 && Math.abs(gx) <= 7 && y >= eyeRowV - 3 && y <= eyeRowV - 1 && z >= cz + fzV - 3) {
            // Broad half-orc zygomatic cheek highlight
            grid.set(x, y, z, lerpColorHex(v & 0xffffff, skinHi, 0.28), 'skin_living');
          } else if (y === eyeRowV + 2 && Math.abs(gx) <= 6 && z >= cz + fzV - 2) {
            // Heavy weathered brow ridge highlight
            grid.set(x, y, z, lerpColorHex(v & 0xffffff, skinHi, 0.25), 'skin_living');
          }
        } else if (wy < lm.clavicleY && Math.abs(wx) > 0.18) {
          // Muscular forearm/hand shading: warm olive ridge highlight on outer/anterior muscles, deep shade under
          const isHand = wy < (lm.arm?.wrist?.[1] ?? 0.96);
          if (isHand) {
            const isKnuckle = wz > 0.022 && y % 3 === 0;
            grid.set(x, y, z, lerpColorHex(v & 0xffffff, isKnuckle ? skinHi : skinWarm, isKnuckle ? 0.28 : 0.14), 'skin_living');
          } else {
            const ridge = Math.sin((wy * 18) + (Math.abs(wx) * 14));
            const target = wz > 0.005 && ridge > 0.15 ? skinHi : (wz < -0.02 ? skinShadow : skinWarm);
            grid.set(x, y, z, lerpColorHex(v & 0xffffff, target, 0.20), 'skin_living');
          }
        }
      }
    }
  }

  // Subtle weathered battle scar diagonally across right cheek (pure surface paint on solid skin_living)
  for (let k = 0; k < 5; k += 1) {
    const ix = cx + 4 + Math.floor(k * 0.6);
    const iy = eyeRowV - 2 - k;
    for (let z = cz + fzV + 2; z >= cz + fzV - 3; z -= 1) {
      if (!grid.inBounds(ix, iy, z)) continue;
      const v = grid.get(ix, iy, z);
      if (!v) continue;
      if (((v >>> 24) & 0xff) === skinMatId) {
        grid.set(ix, iy, z, lerpColorHex(v & 0xffffff, scarHex, 0.52), 'skin_living');
      }
      break;
    }
  }

  // Refine symmetric Option B eyes (vivid amber-fire at BOTH LOD0 and LOD1!)
  refineSymmetricHalfOrcEyes(grid, eyeIrisHex, skinToneHex);

  // 5. Sturdy Grounded Feet Sole Reinforcement (2v thick solid iron-dark sole at y=0..1 surviving LOD1)
  for (let y = 0; y <= 1; y += 1) {
    for (let z = 0; z < grid.dimZ; z += 1) {
      for (let x = 0; x < grid.dimX; x += 1) {
        const v = grid.get(x, y, z);
        if (((v >>> 24) & 0xff) === leatherMatId) {
          grid.set(x, y, z, 0x1c1715, 'tanned_leather');
        }
      }
    }
  }

  // Clean up any isolated sleeve-edge overhanging cloth pixels on outer mid-biceps + iron collar clasp
  if (!isBaseBody) {
    const sleeveY0 = Math.round(((lm.arm?.midUpper?.[1] ?? 1.32) - 0.04) / vs);
    const sleeveY1 = Math.round(((lm.arm?.midUpper?.[1] ?? 1.32) + 0.04) / vs);
    for (let y = sleeveY0; y <= sleeveY1; y += 1) {
      for (let z = cz - 10; z <= cz + 10; z += 1) {
        for (const sgn of [-1, 1]) {
          for (let dx = shX + 3; dx <= shX + 12; dx += 1) {
            const ix = cx + sgn * dx;
            if (!grid.inBounds(ix, y, z)) continue;
            if (((grid.get(ix, y, z) >>> 24) & 0xff) !== clothMatId) continue;
            // If cloth voxel hangs below with air immediately beneath and skin medially, convert to trim/clear barb
            const below = grid.inBounds(ix, y - 1, z) ? grid.get(ix, y - 1, z) : 0;
            const above = grid.inBounds(ix, y + 1, z) ? grid.get(ix, y + 1, z) : 0;
            if (!below && !above) {
              grid.clear(ix, y, z);
            }
          }
        }
      }
    }
    // Forged-iron collar clasp & oxblood sternum crest on existing front tunic voxels
    const claspY = clavY - 7;
    const paintFrontCloth = (dx, iy, col, mat) => {
      const ix = cx + dx;
      for (let z = cz + 22; z >= cz; z -= 1) {
        if (!grid.inBounds(ix, iy, z)) continue;
        const v = grid.get(ix, iy, z);
        if (!v) continue;
        if (((v >>> 24) & 0xff) === clothMatId) {
          grid.set(ix, iy, z, col, mat);
        }
        break;
      }
    };
    paintFrontCloth(0, claspY, 0x8b939e, 'forged_metal');
    paintFrontCloth(-1, claspY, trimHex, 'silk_trim');
    paintFrontCloth(1, claspY, trimHex, 'silk_trim');
    paintFrontCloth(0, claspY - 1, trimHex, 'silk_trim');
  }

  // 6. Enforce 100% canonical semantic materials (0 matte_voxel, 0 undeclared keys)
  canonicalizeGridMaterials(grid);
  return { floatingAccentParts: [] };
}

const _MOD_RACE_SPEC = Object.freeze({
  assetId: ASSET_ID,
  shortId: 'ironthorn_half_orc',
  name: 'Ironthorn March Half-Orc',
  statureMeters: 1.98,
  hasCrownHeadwear: false,
  extraHeadroomM: 0.34,
  speciesTaxonomy: SPECIES_TAXONOMY,
  sculptSpeciesParts: sculptIronthornHalfOrcParts,
  defaults: Object.freeze({
    buildId: 'stout',
    facePresetId: 'nordic_square_04',
    hairstyleId: 'topknot_bun_05',
    eyebrowId: 'thick_veteran_03',
    beardId: 'none',
    earHornAttachmentId: 'orc_tusk_ear_01',
    tattooScarId: 'none',
    eyePupilStyle: 'round',
    skinToneHex: 0x768d68,
    hairColorHex: 0x1c1816,
    eyebrowColorHex: 0x181512,
    eyeIrisHex: 0xf59e0b,
    underTunicMainHex: 0x3b414c,
    underTunicShadeHex: 0x262a33,
    underTunicTrimHex: 0xa82020,
    trouserMainHex: 0x252830,
    trouserShadeHex: 0x17191f,
    bootHex: 0x3c2a1e,
  }),
});

const _MOD_CONTRACTS = createModularRaceContracts({
  assetId: ASSET_ID,
  facePresetId: 'nordic_square_04',
  statureMeters: 1.98,
  irisHex: '#f59e0b',
  eyelidHex: '#4f6344',
  pupilStyle: 'round',
  archetype: 'heavy_biped',
});

export const EYE_SOCKETS = _MOD_CONTRACTS.eyeSockets;
export const EXPRESSION_SPEC = _MOD_CONTRACTS.expressionSpec;
export const BONES = _MOD_CONTRACTS.bones;
export const BONES_27 = _MOD_CONTRACTS.bones27;
export const SKIRT_BONES = _MOD_CONTRACTS.skirtBones;
export const RACIAL_ANCHORS = _MOD_CONTRACTS.racialAnchors;
export const SOCKETS = _MOD_CONTRACTS.sockets;
export const EXTENSION_ANCHORS = _MOD_CONTRACTS.extensionAnchors;
export const BODY_MASK = _MOD_CONTRACTS.bodyMask;
export const MOTION_FIT = _MOD_CONTRACTS.motionFit;

export function buildVisual(ctx = {}) {
  return assembleModularRace(_MOD_RACE_SPEC, null, ctx);
}

export const STYLE_VARIANTS = createStyleVariants(_MOD_RACE_SPEC, buildVisual);

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  meta: ASSET_META,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  motionFit: MOTION_FIT,
  speciesTaxonomy: SPECIES_TAXONOMY,
  bodyMask: BODY_MASK,
  bones: BONES,
  bones27: BONES_27,
  skirtBones: SKIRT_BONES,
  racialAnchors: RACIAL_ANCHORS,
  sockets: SOCKETS,
  extensionAnchors: EXTENSION_ANCHORS,
  styleVariants: STYLE_VARIANTS,
  materialKeys: CANONICAL_MATERIAL_KEYS,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
