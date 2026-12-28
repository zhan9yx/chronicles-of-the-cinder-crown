/**
 * @file src/content/packs/races_classes/standalone/race_astral_high_elf.js
 * Standalone Tier C (0.010m) Rev C3 Modular V2 playable race module for
 * Astral Observatory High Elf (`c2_rc_race_astral_high_elf`, ref `c7_face_elf`).
 *
 * Self-contained pure-JS micro-voxel sculptor with zero `three` imports,
 * zero top-level build calls, zero `matte_voxel` (100% canonical semantic materials),
 * and symmetric LOD0/LOD1 Option B starlight eyes.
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

export const ASSET_ID = 'c2_rc_race_astral_high_elf';
export const PACK_ID = 'pack_c2_races_classes_builds';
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
  glaze_gem: 'emissive_rune',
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
  refId: 'c7_face_elf',
  name: 'Astral Observatory High Elf',
  tier: 'C',
  revision: 'Rev C3 Modular V2',
  voxelSizeMeters: VOXEL_SIZE_METERS,
  statureMeters: 1.8,
  footPlaneY: 0,
  fittedUnderTunic: true,
  hasWeldedGear: false,
  modularV2: true,
  materialChannelRefs: Object.freeze({
    eyeCornea: 30,
    eyelidSkin: 31,
    skinLiving: 32,
  }),
  speciesTaxonomy: SPECIES_TAXONOMY,
  tags: Object.freeze(['race', 'elf', 'high_elf', 'astral', 'tier_c', 'rev_c3', 'standalone']),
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

function refineSymmetricHighElfEyes(grid, irisHex, skinToneHex) {
  const cx = Math.floor(grid.dimX / 2);
  const corneaId = grid._matIndexByKey?.get('eye_cornea') ?? 30;
  const lidId = grid._matIndexByKey?.get('eyelid_skin') ?? 31;

  let minY = grid.dimY;
  let maxY = -1;
  let maxZ = -1;
  for (let y = Math.floor(grid.dimY * 0.6); y < grid.dimY; y += 1) {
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

  // Preserve closed/half blink shutters: only refine rows whose front corneaZ is eye_cornea.
  const rowOpen = (y, gx) => ((grid.get(cx + gx, y, corneaZ) >>> 24) & 0xff) === corneaId;
  const sclera = 0xeae5dc;
  const scleraShade = 0xcfc9be;
  const pupil = 0x151e34;
  const irisVivid = irisHex;
  const irisBright = lerpColorHex(irisHex, 0x9be7ff, 0.42);
  const catchlight = lerpColorHex(irisHex, 0xf2fbff, 0.72);
  const upperLid = lerpColorHex(shadeColorHex(skinToneHex, 0.72), 0x2d3548, 0.72);
  const lowerLid = lerpColorHex(skinToneHex, shadeColorHex(skinToneHex, 0.84), 0.42);
  const wingCol = lerpColorHex(skinToneHex, 0x3b455e, 0.52);

  for (const sgn of [-1, 1]) {
    // Radially mirrored columns so LOD0 & LOD1 (downsample(2)) are 100% left-right symmetric!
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

    // Crisp flush upper lash line & graceful outer wing without downward overhang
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

function sculptAstralHighElfParts(brush, lm, info) {
  const {
    grid,
    isBaseBody,
    showHat,
    skinToneHex = 0xf2dfd0,
    hairColorHex = 0xe6ecf5,
    eyeIrisHex = 0x38bdf8,
    tunicHex = 0x262e73,
    trimHex = 0xe2e8f0,
  } = info || {};
  if (!grid) return { floatingAccentParts: [] };

  const vs = grid.voxelSizeMeters || 0.01;
  const cx = Math.floor(grid.dimX / 2);
  const cz = Math.floor(grid.dimZ / 2);
  const headH = Math.max(0.18, lm.headCrownY - lm.chinY);
  const headXZScale = Math.max(0.75, (lm.faceFrontZ ?? 0.098) / 0.100);
  const eyeY = lm.chinY + 0.4583 * headH;
  const earX = 0.096 * headXZScale;
  const earY = lm.chinY + 0.435 * headH;
  const skinMatId = grid._matIndexByKey?.get('skin_living') ?? 32;
  const clothMatId = grid._matIndexByKey?.get('woven_cloth') ?? 1;
  const leatherMatId = grid._matIndexByKey?.get('tanned_leather') ?? 3;
  const furMatId = grid._matIndexByKey?.get('fur') ?? 7;

  const skinHi = lerpColorHex(skinToneHex, 0xfff6ee, 0.36);
  const skinWarm = shadeColorHex(skinToneHex, 0.86, 0.06);
  const skinShadow = shadeColorHex(skinToneHex, 0.74, -0.04);
  const silverBase = hairColorHex;
  const silverHi = lerpColorHex(hairColorHex, 0xffffff, 0.48);
  const silverShade = shadeColorHex(hairColorHex, 0.78, -0.08);
  const goldBraid = 0xdcc07a;
  const goldBraidHi = 0xf2dfab;
  const goldClasp = 0xd6b15c;
  const silverMetal = 0xe2ebf8;
  const astralGem = 0x5cd6ff;

  // 1. Crisp Swept-Back High-Elven Pointed Ears (proud upswept angle, clear of hair)
  const earYMin = Math.round((earY - 0.025) / vs);
  const earYMax = Math.round((earY + 0.065) / vs);
  for (const sgn of [-1, 1]) {
    // Clear stubby horizontal ear tips outside skull boundary before sculpting swept elven blades
    for (let iy = earYMin; iy <= earYMax; iy += 1) {
      for (let iz = cz - 10; iz <= cz + 2; iz += 1) {
        for (let dx = 10; dx <= 17; dx += 1) {
          const ix = cx + sgn * dx;
          if (!grid.inBounds(ix, iy, iz)) continue;
          if (((grid.get(ix, iy, iz) >>> 24) & 0xff) === skinMatId) {
            grid.clear(ix, iy, iz);
          }
        }
      }
    }
    // Sculpt elegant swept-back and upswept pointed ears with helix rim + shaded inner concha
    const earSteps = 16;
    for (let k = 0; k <= earSteps; k += 1) {
      const t = k / earSteps;
      const ex = sgn * (earX - 0.008 * headXZScale + t * 0.064 * headXZScale);
      const ey = earY - 0.002 + t * 0.036 + t * t * 0.010;
      const ez = -0.008 * headXZScale - t * 0.048 * headXZScale;
      const rY = Math.max(0.0055, (0.015 - t * 0.0095) * headXZScale);
      const rZ = Math.max(0.0055, (0.011 - t * 0.0055) * headXZScale);
      const ix = Math.round(cx + ex / vs);
      const iy0 = Math.floor((ey - rY) / vs);
      const iy1 = Math.ceil((ey + rY) / vs);
      const iz0 = Math.floor(cz + (ez - rZ) / vs);
      const iz1 = Math.ceil(cz + (ez + rZ) / vs);
      for (let iy = iy0; iy <= iy1; iy += 1) {
        const ny = (iy * vs - ey) / Math.max(0.004, rY);
        for (let iz = iz0; iz <= iz1; iz += 1) {
          const nz = ((iz - cz) * vs - ez) / Math.max(0.004, rZ);
          if (ny * ny + nz * nz > 1.05) continue;
          if (!grid.inBounds(ix, iy, iz)) continue;
          const isHelixRim = ny > 0.35;
          const isConcha = t > 0.10 && t < 0.55 && nz > 0.15 && Math.abs(ny) < 0.45;
          const col = isConcha ? skinShadow : isHelixRim ? skinHi : (t > 0.72 ? skinWarm : skinToneHex);
          grid.set(ix, iy, iz, col, 'skin_living');
        }
      }
    }
  }

  // 2. Refined High-Elven Cheekbone, Nasal Bridge & Clean Lip Sculpting + Symmetric Eyes
  const fzV = Math.round((lm.faceFrontZ ?? 0.098) / vs);
  const eyeRowV = Math.round(eyeY / vs);
  for (let iy = eyeRowV - 7; iy <= eyeRowV + 4; iy += 1) {
    for (let gx = -8; gx <= 8; gx += 1) {
      const ix = cx + gx;
      for (let gz = fzV + 1; gz >= fzV - 4; gz -= 1) {
        const iz = cz + gz;
        if (!grid.inBounds(ix, iy, iz)) continue;
        const v = grid.get(ix, iy, iz);
        if (!v) continue;
        if (((v >>> 24) & 0xff) !== skinMatId) break;
        const absX = Math.abs(gx);
        // Sculpted high cheekbones (soft pearlescent lift)
        if (absX >= 4 && absX <= 7 && iy >= eyeRowV - 3 && iy <= eyeRowV - 1) {
          grid.set(ix, iy, iz, lerpColorHex(v & 0xffffff, skinHi, 0.34), 'skin_living');
        } else if (absX <= 1 && iy >= eyeRowV - 3 && iy <= eyeRowV) {
          // Slender luminous nose bridge
          grid.set(ix, iy, iz, lerpColorHex(v & 0xffffff, skinHi, 0.24), 'skin_living');
        } else if (absX >= 4 && absX <= 7 && iy <= eyeRowV - 5 && iy >= eyeRowV - 7) {
          // Subtle tapered hollow below cheekbone
          grid.set(ix, iy, iz, lerpColorHex(v & 0xffffff, skinWarm, 0.25), 'skin_living');
        }
        break;
      }
    }
  }
  refineSymmetricHighElfEyes(grid, eyeIrisHex, skinToneHex);

  // 3. Graceful Silver-Gold Braided Hair & Delicate Astral Filigree Diadem (dressed mode only)
  // Check whether hair was sculpted (skip in bare/base_body or empty hairstyleId)
  let hasHair = false;
  const crownScanY = Math.round((lm.headCrownY - 0.02) / vs);
  for (let x = cx - 6; x <= cx + 6 && !hasHair; x += 1) {
    for (let z = cz - 10; z <= cz - 2; z += 1) {
      if (grid.inBounds(x, crownScanY, z) && ((grid.get(x, crownScanY, z) >>> 24) & 0xff) === furMatId) {
        hasHair = true;
        break;
      }
    }
  }

  if (!isBaseBody && hasHair) {
    // Enrich existing silver hair locks with luminous pearl-silver vertical sheen
    for (let y = Math.round((lm.clavicleY - 0.08) / vs); y < grid.dimY; y += 1) {
      for (let z = cz - 18; z <= cz + 12; z += 1) {
        for (let x = cx - 14; x <= cx + 14; x += 1) {
          if (!grid.inBounds(x, y, z)) continue;
          const v = grid.get(x, y, z);
          if (((v >>> 24) & 0xff) !== furMatId) continue;
          const wave = Math.sin((x - cx) * 0.55 + y * 0.22);
          const col = wave > 0.55 ? silverHi : wave < -0.60 ? silverShade : silverBase;
          grid.set(x, y, z, col, 'fur');
        }
      }
    }

    // Interwoven silver-and-champagne-gold braided temple plaits sweeping ABOVE pointed ears to back crown
    const braidStartY = lm.chinY + 0.71 * headH;
    const braidMidY = lm.chinY + 0.61 * headH;
    const braidJoinY = lm.chinY + 0.44 * headH;
    for (const sgn of [-1, 1]) {
      const steps = 28;
      for (let k = 0; k <= steps; k += 1) {
        const t = k / steps;
        const bx = sgn * (0.068 + Math.sin(t * Math.PI * 0.85) * 0.044 - t * 0.068) * headXZScale;
        const by = braidStartY * (1 - t) + braidJoinY * t + Math.sin(t * Math.PI) * (braidMidY - 0.5 * (braidStartY + braidJoinY));
        const bz = (0.052 - t * 0.166 - Math.sin(t * Math.PI) * 0.010) * headXZScale;
        const rad = 0.0155 - t * 0.002;
        const isGoldStrand = (k % 3 === 0);
        const col = isGoldStrand ? (k % 6 === 0 ? goldBraidHi : goldBraid) : (k % 2 === 0 ? silverHi : silverBase);
        const mat = (k === 6 || k === 18) ? 'brass_metal' : 'fur';
        const ri = Math.ceil(rad / vs);
        for (let dx = -ri; dx <= ri; dx += 1) {
          for (let dy = -ri; dy <= ri; dy += 1) {
            if (dx * dx + dy * dy > (rad / vs) * (rad / vs) + 0.25) continue;
            const ix = Math.round(cx + bx / vs) + dx;
            const iy = Math.round(by / vs) + dy;
            const iz = Math.round(cz + bz / vs);
            if (!grid.inBounds(ix, iy, iz)) continue;
            // Never overwrite skin_living on ears/face
            if (((grid.get(ix, iy, iz) >>> 24) & 0xff) === skinMatId) continue;
            grid.set(ix, iy, iz, mat === 'brass_metal' ? goldClasp : col, mat);
          }
        }
      }
    }

    // Graceful central silver-gold braided dorsal plait hugging the upper back cleanly
    const plaitSteps = 26;
    for (let k = 0; k <= plaitSteps; k += 1) {
      const t = k / plaitSteps;
      const py = braidJoinY - t * 0.28;
      const pz = (-0.114 - Math.sin(t * Math.PI * 0.7) * 0.018) * headXZScale;
      const px = Math.sin(t * Math.PI * 6) * 0.004;
      const rad = 0.020 * (1 - t * 0.42);
      const isClasp = k === 1 || k === 13 || k === 23;
      const isGoldWeave = !isClasp && (k % 4 === 0);
      const col = isClasp ? goldClasp : isGoldWeave ? goldBraidHi : (k % 2 === 0 ? silverHi : silverShade);
      const mat = isClasp ? 'brass_metal' : 'fur';
      const ri = Math.ceil(rad / vs);
      for (let dx = -ri; dx <= ri; dx += 1) {
        for (let dz = -ri; dz <= ri; dz += 1) {
          if (dx * dx + dz * dz > (rad / vs) * (rad / vs) + 0.25) continue;
          const ix = Math.round(cx + px / vs) + dx;
          const iy = Math.round(py / vs);
          const iz = Math.round(cz + pz / vs) + dz;
          if (!grid.inBounds(ix, iy, iz)) continue;
          grid.set(ix, iy, iz, col, mat);
        }
      }
    }

    // Sleek skull-hugging Astral Observatory silver-gold filigree diadem (replaces bulky block circlet)
    if (showHat) {
      const cy = Math.round((lm.chinY + headH * 0.735) / vs);
      const rx = 0.102 * headXZScale;
      const rz = 0.108 * headXZScale;
      for (let i = 0; i < 64; i += 1) {
        const a = (i / 64) * Math.PI * 2;
        const px = Math.sin(a) * rx;
        const pz = Math.cos(a) * rz;
        if (pz < -0.055 * headXZScale) continue; // open sleek temple-to-brow diadem
        const ix = Math.round(cx + px / vs);
        const iz = Math.round(cz + pz / vs);
        const isFrontArch = pz > 0.065 * headXZScale;
        const dyArch = isFrontArch && Math.abs(px) < 0.024 ? 1 : 0;
        const col = Math.abs(px) < 0.032 ? silverMetal : (i % 4 === 0 ? goldClasp : silverMetal);
        const mat = Math.abs(px) < 0.032 ? 'forged_metal' : (i % 4 === 0 ? 'brass_metal' : 'forged_metal');
        if (grid.inBounds(ix, cy + dyArch, iz)) {
          grid.set(ix, cy + dyArch, iz, col, mat);
        }
      }
      // Delicate center starlight gem crest hugging forehead curve (no overhanging block)
      let frontSurfZ = Math.round(cz + rz / vs);
      for (let z = cz + 14; z >= cz + 6; z -= 1) {
        if (grid.isSolid(cx, cy + 1, z)) {
          frontSurfZ = z;
          break;
        }
      }
      if (grid.inBounds(cx, cy + 1, frontSurfZ)) {
        grid.set(cx, cy + 1, frontSurfZ, astralGem, 'glaze_gem');
        grid.set(cx, cy + 2, frontSurfZ, silverMetal, 'forged_metal');
        grid.set(cx - 1, cy + 1, frontSurfZ, goldClasp, 'brass_metal');
        grid.set(cx + 1, cy + 1, frontSurfZ, goldClasp, 'brass_metal');
        grid.set(cx, cy, frontSurfZ, silverMetal, 'forged_metal');
      }
    }
  }

  // 4. Tailored Astral Observatory V-Yoke Filigree & Sternum Emblem (strictly on existing solid voxels!)
  if (!isBaseBody) {
    const chestTopY = Math.round(lm.clavicleY / vs);
    const waistY = Math.round((lm.waistY ?? lm.pelvisY + 0.14) / vs);
    const tunicAccent = lerpColorHex(tunicHex, 0x3b49a6, 0.35);
    const paintFrontCloth = (dx, iy, col, mat) => {
      const ix = cx + dx;
      for (let z = cz + 18; z >= cz; z -= 1) {
        if (!grid.inBounds(ix, iy, z)) continue;
        const v = grid.get(ix, iy, z);
        if (!v) continue;
        if (((v >>> 24) & 0xff) === clothMatId) {
          grid.set(ix, iy, z, col, mat);
        }
        break;
      }
    };
    // Subtle silver-gold diamond starlight emblem at sternum below V-neck collar
    const emblemY = chestTopY - 8;
    paintFrontCloth(0, emblemY, astralGem, 'glaze_gem');
    paintFrontCloth(-1, emblemY, goldClasp, 'brass_metal');
    paintFrontCloth(1, emblemY, goldClasp, 'brass_metal');
    paintFrontCloth(0, emblemY + 1, trimHex, 'silk_trim');
    paintFrontCloth(0, emblemY - 1, trimHex, 'silk_trim');
    // Delicate diagonal V-yoke filigree edging framing upper chest
    for (let k = 1; k <= 5; k += 1) {
      paintFrontCloth(-k, emblemY + 1 + k, k % 2 === 0 ? goldClasp : trimHex, k % 2 === 0 ? 'brass_metal' : 'silk_trim');
      paintFrontCloth(k, emblemY + 1 + k, k % 2 === 0 ? goldClasp : trimHex, k % 2 === 0 ? 'brass_metal' : 'silk_trim');
    }
    // Tailored astral belt buckle accent at waist + subtle tonal indigo seams
    for (let dx = -2; dx <= 2; dx += 1) {
      paintFrontCloth(dx, waistY, Math.abs(dx) <= 1 ? goldClasp : trimHex, Math.abs(dx) <= 1 ? 'brass_metal' : 'silk_trim');
    }
    for (let y = waistY + 2; y <= emblemY - 3; y += 3) {
      paintFrontCloth(-3, y, tunicAccent, 'woven_cloth');
      paintFrontCloth(3, y, tunicAccent, 'woven_cloth');
    }
    // Silver observatory cuff filigree on boots (strictly recoloring top cuff voxels)
    const bootCuffY = Math.round(Math.min(lm.kneeY - 0.06, Math.max(0.06, lm.ankleY + 0.08)) / vs);
    for (let y = bootCuffY - 1; y <= bootCuffY; y += 1) {
      for (let z = cz - 14; z <= cz + 18; z += 1) {
        for (let x = cx - 22; x <= cx + 22; x += 1) {
          if (!grid.inBounds(x, y, z)) continue;
          const v = grid.get(x, y, z);
          if (((v >>> 24) & 0xff) === leatherMatId && (x + z) % 3 === 0) {
            grid.set(x, y, z, trimHex, 'silk_trim');
          }
        }
      }
    }
  }

  // 5. Enforce 100% canonical semantic materials (0 matte_voxel, 0 undeclared keys)
  canonicalizeGridMaterials(grid);
  return { floatingAccentParts: [] };
}

const _MOD_RACE_SPEC = Object.freeze({
  assetId: ASSET_ID,
  shortId: 'astral_high_elf',
  name: 'Astral Observatory High Elf',
  statureMeters: 1.8,
  hasCrownHeadwear: false,
  extraHeadroomM: 0.34,
  speciesTaxonomy: SPECIES_TAXONOMY,
  sculptSpeciesParts: sculptAstralHighElfParts,
  defaults: Object.freeze({
    buildId: 'standard',
    facePresetId: 'elven_refined_05',
    hairstyleId: 'shoulder_waves_04',
    eyebrowId: 'arched_refined_01',
    beardId: 'none',
    earHornAttachmentId: 'elf_pointed_01',
    tattooScarId: 'none',
    eyePupilStyle: 'round',
    skinToneHex: 0xf2dfd0,
    hairColorHex: 0xe6ecf5,
    eyebrowColorHex: 0x9aa8bc,
    eyeIrisHex: 0x38bdf8,
    underTunicMainHex: 0x262e73,
    underTunicShadeHex: 0x1a2054,
    underTunicTrimHex: 0xe2e8f0,
    trouserMainHex: 0xd8e0ec,
    trouserShadeHex: 0xb4c2d6,
    bootHex: 0x2f3747,
  }),
});

const _MOD_CONTRACTS = createModularRaceContracts({
  assetId: ASSET_ID,
  facePresetId: 'elven_refined_05',
  statureMeters: 1.8,
  irisHex: '#38bdf8',
  eyelidHex: '#cbb3a0',
  pupilStyle: 'round',
  archetype: 'agile_biped',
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
