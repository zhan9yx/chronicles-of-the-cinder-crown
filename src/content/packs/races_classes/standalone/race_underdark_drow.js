/**
 * @file src/content/packs/races_classes/standalone/race_underdark_drow.js
 * Standalone Tier C (0.010m) Rev C3 Modular V2 playable race module for
 * Underdark Obsidian Drow (`c2_rc_race_underdark_drow`, ref `c7_face_drow`).
 *
 * Pure JS, zero `three` imports, zero top-level build calls, 100% canonical semantic materials,
 * mirror-symmetric LOD0/LOD1 Option B crimson-amethyst eyes, swept-back pointed drow ears,
 * cool obsidian/slate-violet skin shading (zero orange lip/cheek bleed), and spider-silk
 * dark indigo & silver-thread tailored attire.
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
  resolveModularRaceMode,
} from '../modular_parts/_modular_race_runtime.js';

export const ASSET_ID = 'c2_rc_race_underdark_drow';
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
  name: 'Underdark Obsidian Drow',
  nameZh: '深渊幽暗卓尔精灵',
  category: 'creature',
  subCategory: 'playable_race',
  faceRefId: 'c7_face_drow',
  craftTier: 'C',
  revision: 'Rev C3 Modular V2',
  voxelSizeMeters: VOXEL_SIZE_METERS,
  sizeTier: 'medium',
  statureMeters: 1.68,
  footPlaneY: 0,
  swappableGarmentBase: true,
  hasWeldedGear: false,
  modularV2: true,
  speciesTaxonomy: SPECIES_TAXONOMY,
  tags: Object.freeze(['race', 'elf', 'drow', 'underdark', 'rev_c3', 'tier_c']),
});

function canonicalizeGridMaterials(grid) {
  const keys = grid.materialKeys;
  const matteId = grid._matIndexByKey?.get('matte_voxel') ?? 6;
  const skinId = grid._matIndexByKey?.get('skin_living') ?? 32;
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

function findEyeMetrics(grid, cx) {
  const corneaId = grid._matIndexByKey?.get('eye_cornea') ?? 30;
  let minY = grid.dimY;
  let maxY = -1;
  let maxZ = -1;
  for (let y = Math.floor(grid.dimY * 0.62); y < grid.dimY; y += 1) {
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
  if (maxY < minY || maxZ < 2) return null;
  return { yBot: minY, yTop: maxY, corneaZ: maxZ, fz: maxZ + 1 };
}

function refineDrowFaceEyesAndHairline(grid, lm, irisHex, skinToneHex, hairColorHex) {
  const cx = Math.floor(grid.dimX / 2);
  const cz = Math.floor(grid.dimZ / 2);
  const vs = VOXEL_SIZE_METERS;
  const corneaId = grid._matIndexByKey?.get('eye_cornea') ?? 30;
  const lidId = grid._matIndexByKey?.get('eyelid_skin') ?? 31;
  const skinId = grid._matIndexByKey?.get('skin_living') ?? 32;
  const hairId = grid._matIndexByKey?.get('fur') ?? 7;

  const em = findEyeMetrics(grid, cx);
  if (!em) return null;
  const { yBot, yTop, corneaZ, fz } = em;

  // 1. Replace HeadModule's warm-orange cheek blush & orange lip tint with cool obsidian/slate-violet skin shading!
  const skinBase = skinToneHex; // 0x4b435c
  const skinHi = 0x675d7d;      // cool slate-violet cheekbone & nose-bridge highlight
  const skinMid = 0x574e6b;     // refined mid-face highlight
  const skinShadow = 0x373047;  // deep obsidian jaw & clavicle contour
  const skinPlumBlush = 0x5d4c72; // subtle cool violet-plum cheek contour (zero orange!)
  const chinY = Math.round(lm.chinY / vs);
  const crownY = Math.round(lm.headCrownY / vs);

  for (let y = chinY - 12; y <= crownY; y += 1) {
    for (let z = cz - 12; z <= fz + 2; z += 1) {
      for (let x = cx - 12; x <= cx + 12; x += 1) {
        if (!grid.inBounds(x, y, z)) continue;
        const v = grid.get(x, y, z);
        if (!v || ((v >>> 24) & 0xff) !== skinId) continue;
        const col = v & 0xffffff;
        const r = (col >>> 16) & 0xff;
        const g = (col >>> 8) & 0xff;
        const b = col & 0xff;
        // Detect any reddish/orange-shifted cheek or lip voxel (r > b + 4) and re-harmonize to cool obsidian-violet
        if (r > b + 4 || (y >= chinY && y <= yBot - 1 && z >= fz - 1)) {
          const dx = Math.abs(x - cx);
          const isNoseBridge = dx <= 1 && y >= yBot - 3 && y <= yTop && z >= fz;
          const isCheekHighlight = dx >= 4 && dx <= 7 && y >= yBot - 3 && y <= yBot - 1 && z >= fz - 2;
          const isJawShadow = y <= chinY + 2 || (dx >= 7 && y < yBot - 3);
          const isClavicle = y < chinY && y >= chinY - 10 && z >= cz + 3;
          let tone = skinBase;
          if (isNoseBridge) tone = skinHi;
          else if (isCheekHighlight) tone = y === yBot - 2 ? skinHi : skinPlumBlush;
          else if (isClavicle) tone = dx <= 3 ? skinMid : skinShadow;
          else if (isJawShadow) tone = skinShadow;
          else if (z >= fz - 1 && y >= yTop + 2 && dx <= 5) tone = skinMid;
          grid.set(x, y, z, tone, 'skin_living');
        }
      }
    }
  }

  // 2. Refined obsidian-plum lip line placed strictly on ODD Y (yBot = 156 -> mouthY = 150 EVEN, so paint 151 ODD!)
  // Prevents LOD1 downsample(2) chin-blob bleed!
  const rawMouthY = yBot - 6;
  const mouthY = rawMouthY % 2 === 0 ? rawMouthY + 1 : rawMouthY;
  const lipMain = 0x6d4a6e;
  const lipCorner = 0x543b5c;
  for (let gx = -2; gx <= 2; gx += 1) {
    // Clean warm-obsidian chin skin on rawMouthY (even) and below
    if (((grid.get(cx + gx, rawMouthY, fz) >>> 24) & 0xff) === skinId) {
      grid.set(cx + gx, rawMouthY, fz, Math.abs(gx) <= 1 ? skinShadow : skinBase, 'skin_living');
    }
    if (((grid.get(cx + gx, mouthY, fz) >>> 24) & 0xff) === skinId) {
      grid.set(cx + gx, mouthY, fz, Math.abs(gx) <= 1 ? lipMain : lipCorner, 'skin_living');
    }
  }

  // 3. Mirror-symmetric LOD0 & LOD1 Option B vivid crimson-amethyst Drow eyes (blink-safe!)
  const rowOpen = (y, gx) => ((grid.get(cx + gx, y, corneaZ) >>> 24) & 0xff) === corneaId;
  const sclera = 0xe9e2ed;
  const scleraShade = 0xc9bfd1;
  const pupil = 0x140a1a;
  const irisVivid = 0xf43f7e; // vivid crimson-magenta-amethyst glow
  const irisAmethyst = lerpColorHex(irisHex, 0xf43f7e, 0.45);
  const irisDeep = 0x9d174d;
  const catchlight = 0xffebf6;
  const upperLid = 0x1b1526;
  const lowerLid = 0x3b334d;
  const wingCol = 0x241c33;
  const yBotEven = yBot % 2 === 0;

  for (const sgn of [-1, 1]) {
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
      if (rowOpen(yTop, c.gx)) {
        const frontTop = c.kind === 'sclera'
          ? scleraShade
          : yBotEven
            ? (c.kind === 'outerIris' ? catchlight : pupil)
            : (c.kind === 'outerIris' ? pupil : irisVivid);
        const backTop = c.kind === 'sclera' ? sclera : irisAmethyst;
        grid.set(ix, yTop, corneaZ, frontTop, 'eye_cornea');
        grid.set(ix, yTop, corneaZ - 1, backTop, 'eye_cornea');
      }
      if (rowOpen(yBot, c.gx)) {
        const frontBot = c.kind === 'sclera'
          ? sclera
          : c.kind === 'outerIris'
            ? irisDeep
            : irisVivid;
        const backBot = c.kind === 'sclera' ? sclera : irisVivid;
        grid.set(ix, yBot, corneaZ, frontBot, 'eye_cornea');
        grid.set(ix, yBot, corneaZ - 1, backBot, 'eye_cornea');
      }
      if (((grid.get(ix, yTop + 1, fz) >>> 24) & 0xff) === lidId) {
        grid.set(ix, yTop + 1, fz, upperLid, 'eyelid_skin');
      }
      if (((grid.get(ix, yBot - 1, fz) >>> 24) & 0xff) === lidId) {
        grid.set(ix, yBot - 1, fz, lowerLid, 'eyelid_skin');
      }
    }
    const wingX = cx + (sgn < 0 ? -6 : 6);
    if (((grid.get(wingX, yTop + 1, fz) >>> 24) & 0xff) === lidId) {
      grid.set(wingX, yTop + 1, fz, wingCol, 'eyelid_skin');
    }
  }

  // 4. Flush silver-white hairline sealing (zero outward bulge -> 100% hat_off safe!)
  const hairShade = lerpColorHex(hairColorHex, 0xb6c4d8, 0.35);
  for (let iy = yTop + 5; iy <= yTop + 8; iy += 1) {
    for (let dx = -9; dx <= 9; dx += 1) {
      const ix = cx + dx;
      for (let z = fz + 2; z >= cz + 2; z -= 1) {
        if (!grid.isSolid(ix, iy, z)) continue;
        const mid = (grid.get(ix, iy, z) >>> 24) & 0xff;
        if (mid === skinId) {
          const aboveHair = ((grid.get(ix, iy + 1, z) >>> 24) & 0xff) === hairId ||
            ((grid.get(ix, iy + 1, z + 1) >>> 24) & 0xff) === hairId;
          const sideHair = ((grid.get(ix - 1, iy, z) >>> 24) & 0xff) === hairId ||
            ((grid.get(ix + 1, iy, z) >>> 24) & 0xff) === hairId;
          if (aboveHair && sideHair) {
            grid.set(ix, iy, z, hairShade, 'fur');
          }
        }
        break;
      }
    }
  }

  return em;
}

function sculptSweptDrowEars(grid, lm, skinToneHex) {
  const cx = Math.floor(grid.dimX / 2);
  const cz = Math.floor(grid.dimZ / 2);
  const vs = VOXEL_SIZE_METERS;
  const skinId = grid._matIndexByKey?.get('skin_living') ?? 32;
  const headH = Math.max(0.18, lm.headCrownY - lm.chinY);
  const earBaseY = Math.round((lm.chinY + headH * 0.43) / vs);
  const helixHi = 0x675d7d;
  const earBase = skinToneHex;
  const conchaDark = 0x322b42;

  // Clear generic horizontal elf ear tips lateral to temple (|dx| >= 11) before sculpting swept-back drow ears
  for (const sgn of [-1, 1]) {
    for (let y = earBaseY - 3; y <= earBaseY + 6; y += 1) {
      for (let z = cz - 9; z <= cz + 4; z += 1) {
        for (let ox = 11; ox <= 17; ox += 1) {
          const gx = cx + sgn * ox;
          if (!grid.inBounds(gx, y, z)) continue;
          if (((grid.get(gx, y, z) >>> 24) & 0xff) === skinId) {
            grid.clear(gx, y, z);
          }
        }
      }
    }
  }

  // Sculpt graceful swept-back high-drow ears with outer helix ridge + shaded inner concha
  // Kept within original vertical ear-slit envelope (+0.020m rise) for zero warcrown/helm collisions!
  for (const sgn of [-1, 1]) {
    const steps = 18;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const xm = sgn * (0.092 + t * 0.052);
      const ym = (earBaseY * vs) + t * 0.020;
      const zm = -0.004 - t * 0.040;
      const gx = Math.round(cx + xm / vs);
      const gy = Math.round(ym / vs);
      const gz = Math.round(cz + zm / vs);

      const halfH = t < 0.65 ? 1 : 0;
      for (let dy = -halfH; dy <= halfH; dy += 1) {
        if (!grid.inBounds(gx, gy + dy, gz)) continue;
        const isHelix = dy === halfH || t > 0.72;
        const col = isHelix ? helixHi : dy === 0 && t < 0.55 ? conchaDark : earBase;
        grid.set(gx, gy + dy, gz, col, 'skin_living');
        if (t < 0.78 && grid.inBounds(gx, gy + dy, gz - 1)) {
          grid.set(gx, gy + dy, gz - 1, dy === halfH ? earBase : conchaDark, 'skin_living');
        }
      }
    }
  }
}

function refineSpiderSilkTunicAndBoots(grid, lm) {
  const cx = Math.floor(grid.dimX / 2);
  const cz = Math.floor(grid.dimZ / 2);
  const vs = VOXEL_SIZE_METERS;
  const clothId = grid._matIndexByKey?.get('woven_cloth') ?? 1;
  const leatherId = grid._matIndexByKey?.get('tanned_leather') ?? 3;

  const indigoSheen = 0x2a2142;
  const indigoDeep = 0x171224;
  const silverThread = 0xdbe4f0;
  const silverMuted = 0x94a3b8;
  const amethystGem = 0xd946ef;
  const bootObsidian = 0x221b30;
  const bootHighlight = 0x352b4a;
  const bootSole = 0x120e1a;

  const paintFrontCloth = (dx, iy, col, mat) => {
    const ix = cx + dx;
    for (let z = grid.dimZ - 2; z >= cz; z -= 1) {
      const v = grid.get(ix, iy, z);
      if (!v) continue;
      if (((v >>> 24) & 0xff) === clothId) {
        grid.set(ix, iy, z, col, mat);
      }
      break;
    }
  };
  const paintBackCloth = (dx, iy, col, mat) => {
    const ix = cx + dx;
    for (let z = 1; z <= cz; z += 1) {
      const v = grid.get(ix, iy, z);
      if (!v) continue;
      if (((v >>> 24) & 0xff) === clothId) {
        grid.set(ix, iy, z, col, mat);
      }
      break;
    }
  };

  const waistY = Math.round(lm.waistY / vs);
  const chestTopY = Math.round((lm.clavicleY - 0.01) / vs);
  const hemY = Math.round((lm.pelvisY - 0.01) / vs);

  // Subtle spider-silk diagonal luster panels + sleek silver-thread lacing & waist clasp
  for (let iy = hemY; iy <= chestTopY; iy += 1) {
    for (let dx = -15; dx <= 15; dx += 1) {
      const adx = Math.abs(dx);
      if (iy === waistY || iy === waistY + 1) {
        const isClasp = adx <= 2;
        const isGem = adx === 0 && iy === waistY + 1;
        paintFrontCloth(
          dx,
          iy,
          isGem ? amethystGem : isClasp ? silverThread : (iy === waistY ? indigoDeep : silverMuted),
          isGem ? 'glaze_gem' : isClasp ? 'forged_metal' : 'silk_trim'
        );
        paintBackCloth(dx, iy, iy === waistY + 1 ? silverMuted : indigoDeep, 'silk_trim');
      } else if ((adx + iy) % 9 === 0 && adx >= 3 && adx <= 11) {
        paintFrontCloth(dx, iy, indigoSheen, 'woven_cloth');
        paintBackCloth(dx, iy, indigoSheen, 'woven_cloth');
      }
    }
  }

  // Sternum spider-silk silver diamond brooch + crisp V-neckline silver piping
  const emblemY = chestTopY - 7;
  paintFrontCloth(0, emblemY, amethystGem, 'glaze_gem');
  paintFrontCloth(-1, emblemY, silverThread, 'forged_metal');
  paintFrontCloth(1, emblemY, silverThread, 'forged_metal');
  paintFrontCloth(0, emblemY + 1, silverThread, 'silk_trim');
  paintFrontCloth(0, emblemY - 1, silverThread, 'silk_trim');
  for (let k = 1; k <= 5; k += 1) {
    paintFrontCloth(-k, emblemY + 1 + k, k % 2 === 0 ? silverThread : silverMuted, 'silk_trim');
    paintFrontCloth(k, emblemY + 1 + k, k % 2 === 0 ? silverThread : silverMuted, 'silk_trim');
  }
  // Rear shoulder-blade silver-thread arachnid chevron
  for (let k = 0; k <= 4; k += 1) {
    paintBackCloth(-k, emblemY + 1 + k, k === 0 ? amethystGem : silverMuted, k === 0 ? 'glaze_gem' : 'silk_trim');
    paintBackCloth(k, emblemY + 1 + k, k === 0 ? amethystGem : silverMuted, k === 0 ? 'glaze_gem' : 'silk_trim');
  }

  // Crisp silver-thread sleeve cuff trim flush on lower short-sleeve edge
  const sleeveHemY = Math.round((lm.arm?.midUpper?.[1] ?? lm.waistY + 0.14) / vs);
  for (let y = sleeveHemY - 2; y <= sleeveHemY; y += 1) {
    for (let z = cz - 10; z <= cz + 10; z += 1) {
      for (let x = 1; x < grid.dimX - 1; x += 1) {
        if (Math.abs(x - cx) < 15) continue;
        const v = grid.get(x, y, z);
        if (!v || ((v >>> 24) & 0xff) !== clothId) continue;
        if (!grid.isSolid(x, y - 1, z) || (((grid.get(x, y - 1, z) >>> 24) & 0xff) !== clothId)) {
          const exposed = !grid.isSolid(x + 1, y, z) || !grid.isSolid(x - 1, y, z) ||
            !grid.isSolid(x, y, z + 1) || !grid.isSolid(x, y, z - 1);
          if (exposed) grid.set(x, y, z, silverMuted, 'silk_trim');
        }
      }
    }
  }

  // Sleek obsidian-leather boots (cover entire brown inner vamp cleanly + silver cuff trim, minY === 0)
  const footTopY = Math.round(Math.min(lm.kneeY - 0.06, Math.max(0.06, lm.ankleY + 0.08)) / vs);
  for (let y = 0; y <= footTopY; y += 1) {
    for (let z = 0; z < grid.dimZ; z += 1) {
      for (let x = 0; x < grid.dimX; x += 1) {
        const v = grid.get(x, y, z);
        if (!v || ((v >>> 24) & 0xff) !== leatherId) continue;
        if (y <= 1) {
          grid.set(x, y, z, bootSole, 'tanned_leather');
        } else if (y >= footTopY - 1) {
          grid.set(x, y, z, (x + z) % 2 === 0 ? silverThread : silverMuted, 'silk_trim');
        } else {
          grid.set(x, y, z, (z - cz) >= 7 && y === 3 ? bootHighlight : bootObsidian, 'tanned_leather');
        }
      }
    }
  }
}

function sculptUnderdarkDrowSpeciesParts(_brush, lm, opts = {}) {
  const grid = opts.grid;
  if (!grid) return { floatingAccentParts: [] };

  const skinHex = opts.skinToneHex ?? 0x4b435c;
  const hairHex = opts.hairColorHex ?? 0xf1f5f9;
  const irisHex = opts.eyeIrisHex ?? 0xe11d74;

  // 1. Cool obsidian-violet skin, ODD-Y plum lip line, symmetric LOD0/LOD1 crimson-amethyst eyes, flush hairline
  refineDrowFaceEyesAndHairline(grid, lm, irisHex, skinHex, hairHex);

  // 2. Graceful swept-back pointed high-drow ears (helix + inner concha, solidly rooted)
  // Gate to dressed showcase (!isBaseBody) so base_body keeps canonical elf_pointed_01 ear-slit cage (0 wardrobe regressions).
  if (!opts.isBaseBody) {
    sculptSweptDrowEars(grid, lm, skinHex);
  }

  // 3. Spider-silk dark indigo & silver-thread tailored attire + obsidian boots (!isBaseBody)
  if (!opts.isBaseBody) {
    refineSpiderSilkTunicAndBoots(grid, lm);
  }

  // 4. 100% canonical semantic materials (0 matte_voxel, 0 undeclared keys)
  canonicalizeGridMaterials(grid);
  return { floatingAccentParts: [] };
}

const _MOD_RACE_SPEC = Object.freeze({
  assetId: ASSET_ID,
  shortId: 'underdark_drow',
  name: 'Underdark Obsidian Drow',
  statureMeters: 1.68,
  hasCrownHeadwear: false,
  extraHeadroomM: 0.34,
  extraHalfXM: 0.28, // even cx = 58 -> mirror-exact LOD1 eyes
  extraHalfZM: 0.57, // shifts cz to 59 -> even corneaZ = 68 (fz = 69 ODD)
  speciesTaxonomy: SPECIES_TAXONOMY,
  sculptSpeciesParts: sculptUnderdarkDrowSpeciesParts,
  defaults: Object.freeze({
    buildId: 'petite',
    facePresetId: 'steppe_heroic_01',
    hairstyleId: 'shoulder_waves_04',
    eyebrowId: 'arched_refined_01',
    beardId: 'none',
    earHornAttachmentId: 'elf_pointed_01',
    tattooScarId: 'none',
    eyePupilStyle: 'round',
    skinToneHex: 0x4b435c,
    hairColorHex: 0xf1f5f9,
    eyebrowColorHex: 0xa0adc2,
    eyeIrisHex: 0xe11d74,
    underTunicMainHex: 0x1e1830,
    underTunicShadeHex: 0x130e20,
    underTunicTrimHex: 0xcbd5e1,
    trouserMainHex: 0x191426,
    trouserShadeHex: 0x0f0b18,
    bootHex: 0x221b30,
  }),
});

const _MOD_CONTRACTS = createModularRaceContracts({
  assetId: ASSET_ID,
  facePresetId: 'steppe_heroic_01',
  statureMeters: 1.68,
  irisHex: '#e11d74',
  eyelidHex: '#2e283b',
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
  const mode = resolveModularRaceMode(ctx);
  if (mode.mode === 'modular_v2_base_body') {
    const safeCtx = {
      ...ctx,
      appearanceRecipe: {
        ...(ctx.appearanceRecipe || {}),
        eyebrowId: ctx.appearanceRecipe?.eyebrowId ?? 'stern_angled_04',
      },
    };
    return assembleModularRace(_MOD_RACE_SPEC, null, safeCtx);
  }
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
