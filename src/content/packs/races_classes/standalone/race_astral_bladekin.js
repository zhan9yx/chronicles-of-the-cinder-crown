/**
 * @file src/content/packs/races_classes/standalone/race_astral_bladekin.js
 * Standalone Tier C (0.010m) Rev C3 Modular V2 playable race module:
 * Astral Silver-Blade Kin (`c2_rc_race_astral_bladekin`, ref `c7_face_clifferry_folk`).
 *
 * Pure JS, zero `three` imports, zero top-level build calls, 100% canonical semantic materials,
 * mirror-symmetric LOD0/LOD1 Option B luminous astral-cyan eyes, crystalline-silver & starlight-
 * faceted brow/temple/forearm accents (zero detached shards), silver topknot hairpins, and
 * clean tailored martial tunic with metallic edge-piping.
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
import { sculptAstralBladekinParts } from '../modular_parts/astral_bladekin_parts.js';

export const ASSET_ID = 'c2_rc_race_astral_bladekin';
export const PACK_ID = 'pack_c2_races_classes_builds';
export const REF_FACE_ID = 'c7_face_clifferry_folk';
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
  refFaceId: REF_FACE_ID,
  category: 'playable_race',
  name: 'Astral Silver-Blade Kin',
  tier: 'C',
  revision: 'Rev C3 Modular V2',
  voxelSizeMeters: VOXEL_SIZE_METERS,
  statureMeters: 1.78,
  footPlaneY: 0,
  hasWeldedGear: false,
  modularV2: true,
  speciesTaxonomy: SPECIES_TAXONOMY,
  orientation: Object.freeze({ right: '+X', up: '+Y', front: '+Z' }),
  lodSteps: Object.freeze({ lod0: 1, lod1: 2, lod2: 4 }),
});

function registerExtraMaterialSlots(grid, extras) {
  let slot = 12;
  for (const key of extras) {
    if (grid._matIndexByKey?.has(key)) continue;
    while (slot < 29 && !String(grid.materialKeys[slot] || '').startsWith('mat_slot_')) {
      slot += 1;
    }
    if (slot >= 29) break;
    grid.materialKeys[slot] = key;
    grid._matIndexByKey?.set(key, slot + 1);
    slot += 1;
  }
}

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

function refineAstralFaceEyesAndTopknot(grid, lm, irisHex, skinToneHex) {
  const cx = Math.floor(grid.dimX / 2);
  const cz = Math.floor(grid.dimZ / 2);
  const vs = VOXEL_SIZE_METERS;
  const corneaId = grid._matIndexByKey?.get('eye_cornea') ?? 30;
  const lidId = grid._matIndexByKey?.get('eyelid_skin') ?? 31;
  const skinId = grid._matIndexByKey?.get('skin_living') ?? 32;
  const brassId = grid._matIndexByKey?.get('brass_metal') ?? 8;

  const em = findEyeMetrics(grid, cx);
  if (!em) return null;
  const { yBot, yTop, corneaZ, fz } = em;

  // 1. Cool astral-silver face shading (eliminate salmon cheek blotches & orange lipstick!)
  const chinY = Math.round(lm.chinY / vs);
  const crownY = Math.round(lm.headCrownY / vs);
  const skinBase = skinToneHex; // 0xdbeafe
  const skinPearl = 0xf0f7ff;
  const skinShadow = 0xb4cbe6;

  for (let y = chinY; y <= crownY; y += 1) {
    for (let z = cz - 12; z <= fz + 2; z += 1) {
      for (let x = cx - 12; x <= cx + 12; x += 1) {
        if (!grid.inBounds(x, y, z)) continue;
        const v = grid.get(x, y, z);
        if (!v || ((v >>> 24) & 0xff) !== skinId) continue;
        const col = v & 0xffffff;
        const r = (col >>> 16) & 0xff;
        const b = col & 0xff;
        if (r > b - 2) {
          const dx = Math.abs(x - cx);
          const isCheek = dx >= 4 && dx <= 7 && y >= yBot - 3 && y <= yBot - 1 && z >= fz - 2;
          const isJaw = y <= chinY + 2;
          grid.set(x, y, z, isCheek ? skinPearl : isJaw ? skinShadow : skinBase, 'skin_living');
        }
      }
    }
  }

  // Crisp cool silver-slate lip line on ODD Y (yBot = 169 -> mouthY = 163 ODD!)
  const rawMouthY = yBot - 6;
  const mouthY = rawMouthY % 2 === 0 ? rawMouthY + 1 : rawMouthY;
  const lipCol = 0x8ea4bf;
  const lipCorner = 0xa8bcd6;
  for (let gx = -2; gx <= 2; gx += 1) {
    if (((grid.get(cx + gx, mouthY, fz) >>> 24) & 0xff) === skinId) {
      grid.set(cx + gx, mouthY, fz, Math.abs(gx) <= 1 ? lipCol : lipCorner, 'skin_living');
    }
  }

  // 2. Mirror-symmetric LOD0 & LOD1 Option B luminous astral-cyan eyes (blink-safe!)
  const rowOpen = (y, gx) => ((grid.get(cx + gx, y, corneaZ) >>> 24) & 0xff) === corneaId;
  const sclera = 0xedf5fc;
  const scleraShade = 0xd2e2f2;
  const irisCore = irisHex; // 0x38bdf8
  const irisBright = 0x7dd3fc;
  const irisDeep = 0x0284c7;
  const catchlight = 0xe8fbff;
  const upperLid = 0x364a66;
  const lowerLid = 0x9fb8d4;
  const wingCol = 0x4b6485;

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
          : c.kind === 'outerIris'
            ? catchlight
            : irisCore;
        const backTop = c.kind === 'sclera' ? sclera : irisBright;
        grid.set(ix, yTop, corneaZ, frontTop, 'eye_cornea');
        grid.set(ix, yTop, corneaZ - 1, backTop, 'eye_cornea');
      }
      if (rowOpen(yBot, c.gx)) {
        const frontBot = c.kind === 'sclera'
          ? sclera
          : c.kind === 'outerIris'
            ? irisDeep
            : irisBright;
        const backBot = c.kind === 'sclera' ? sclera : irisBright;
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

  // 3. Re-forge topknot_bun_05's mismatched yellow chopsticks into gleaming astral-silver pins!
  const topMinY = Math.round((lm.headCrownY - 0.04) / vs);
  for (let y = topMinY; y < grid.dimY; y += 1) {
    for (let z = cz - 14; z <= cz + 14; z += 1) {
      for (let x = cx - 14; x <= cx + 14; x += 1) {
        if (!grid.inBounds(x, y, z)) continue;
        const v = grid.get(x, y, z);
        if (!v || ((v >>> 24) & 0xff) !== brassId) continue;
        const adx = Math.abs(x - cx);
        const col = adx >= 5 ? 0xcbd5e1 : 0xe2e8f0;
        grid.set(x, y, z, col, 'forged_metal');
      }
    }
  }

  return em;
}

function sculptCrystallineAccentsAndForearmChannels(grid, lm, em) {
  const cx = Math.floor(grid.dimX / 2);
  const cz = Math.floor(grid.dimZ / 2);
  const vs = VOXEL_SIZE_METERS;
  const skinId = grid._matIndexByKey?.get('skin_living') ?? 32;
  const metalId = grid._matIndexByKey?.get('forged_metal') ?? 5;
  const gemId = grid._matIndexByKey?.get('glaze_gem') ?? 11;

  const silverFacet = 0xe2e8f0;
  const silverEdge = 0xcbd5e1;
  const crystalGlaze = 0xbae6fd;
  const starlightCore = 0x38bdf8;
  const starlightBright = 0x99f6ff;

  // 1. Refine brow/temple crystalline facets cleanly (enrich glaze + forged_metal + emissive_rune, zero detached shards!)
  if (em) {
    const { yTop, fz } = em;
    // Upgrade existing brow diamond voxels to crisp layered silver/glaze/emissive-rune
    for (let y = yTop + 3; y <= yTop + 10; y += 1) {
      for (let z = cz + 2; z <= fz + 3; z += 1) {
        for (let x = cx - 9; x <= cx + 9; x += 1) {
          if (!grid.inBounds(x, y, z)) continue;
          const v = grid.get(x, y, z);
          if (!v) continue;
          const mid = (v >>> 24) & 0xff;
          if (mid === metalId || mid === gemId) {
            const adx = Math.abs(x - cx);
            if (adx === 0) {
              grid.set(x, y, z, y === yTop + 6 ? starlightBright : starlightCore, 'glaze_gem');
            } else if (adx === 1) {
              grid.set(x, y, z, 0x0ea5e9, 'glaze');
            } else if (adx === 4) {
              grid.set(x, y, z, starlightCore, 'glaze_gem');
            } else {
              grid.set(x, y, z, adx % 2 === 0 ? silverFacet : silverEdge, 'forged_metal');
            }
          }
        }
      }
    }
    // Add flush crystalline temple inlays curving gracefully toward the pointed astral ears (zero protrusion!)
    for (const sgn of [-1, 1]) {
      for (let k = 0; k < 5; k += 1) {
        const ix = cx + sgn * (6 + Math.min(3, k));
        const iy = yTop + 2 + (k === 1 || k === 2 ? 1 : 0);
        const targetZ = fz - 1 - k;
        for (let ox = 2; ox >= -2; ox -= 1) {
          const px = ix + sgn * ox;
          if (grid.inBounds(px, iy, targetZ) && ((grid.get(px, iy, targetZ) >>> 24) & 0xff) === skinId) {
            const isGlow = k === 1 || k === 3;
            grid.set(px, iy, targetZ, isGlow ? starlightCore : crystalGlaze, isGlow ? 'glaze_gem' : 'glaze');
            break;
          }
        }
      }
    }
  }

  // 2. Paint crisp crystalline-silver & starlight-faceted channels directly onto visible forearm skin (strictly flush!)
  if (lm.arm?.elbow && lm.arm?.wrist) {
    const elbowY = Math.round(lm.arm.elbow[1] / vs);
    const wristY = Math.round(lm.arm.wrist[1] / vs);
    const isExposed = (x, y, z) => (
      !grid.isSolid(x + 1, y, z) ||
      !grid.isSolid(x - 1, y, z) ||
      !grid.isSolid(x, y, z + 1) ||
      !grid.isSolid(x, y, z - 1)
    );

    for (let y = wristY + 2; y <= elbowY - 2; y += 1) {
      const t = (y - wristY) / Math.max(1, elbowY - wristY);
      const armX = lm.arm.wrist[0] + (lm.arm.elbow[0] - lm.arm.wrist[0]) * t;
      const armZ = lm.arm.wrist[2] + (lm.arm.elbow[2] - lm.arm.wrist[2]) * t;
      const isBand = Math.abs(y - Math.round(wristY + 4)) <= 0 || Math.abs(y - Math.round(wristY + (elbowY - wristY) * 0.55)) <= 0;

      for (const sgn of [-1, 1]) {
        const acx = Math.round(cx + (sgn * armX) / vs);
        const acz = Math.round(cz + armZ / vs);
        for (let dz = -6; dz <= 6; dz += 1) {
          for (let dx = -6; dx <= 6; dx += 1) {
            const gx = acx + dx;
            const gz = acz + dz;
            if (Math.abs(gx - cx) < 17) continue;
            if (!grid.inBounds(gx, y, gz)) continue;
            if (((grid.get(gx, y, gz) >>> 24) & 0xff) !== skinId) continue;
            if (!isExposed(gx, y, gz)) continue;

            const isOuterRidge = (sgn > 0 ? dx >= 2 : dx <= -2) && Math.abs(dz) <= 1;
            const isFrontVein = dz >= 2 && Math.abs(dx) <= 1;
            if (isBand) {
              grid.set(gx, y, gz, isOuterRidge ? starlightBright : silverFacet, isOuterRidge ? 'glaze_gem' : 'forged_metal');
            } else if (isOuterRidge) {
              const isFacetGlow = (y % 4 === 0);
              grid.set(gx, y, gz, isFacetGlow ? starlightCore : crystalGlaze, isFacetGlow ? 'glaze_gem' : 'glaze');
            } else if (isFrontVein && y % 5 === 0) {
              grid.set(gx, y, gz, silverEdge, 'forged_metal');
            }
          }
        }
      }
    }
  }
}

function refineAstralMartialTunicAndBoots(grid, lm) {
  const cx = Math.floor(grid.dimX / 2);
  const cz = Math.floor(grid.dimZ / 2);
  const vs = VOXEL_SIZE_METERS;
  const clothId = grid._matIndexByKey?.get('woven_cloth') ?? 1;
  const leatherId = grid._matIndexByKey?.get('tanned_leather') ?? 3;

  const astralIndigoHi = 0x264873;
  const astralIndigoLo = 0x11243d;
  const silverEdge = 0xe2e8f0;
  const silverSteel = 0x94a3b8;
  const starlightCyan = 0x38bdf8;
  const starlightBright = 0x99f6ff;
  const bootSlate = 0x1f2b3d;
  const bootDeep = 0x111926;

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

  // Diagonal martial surcoat piping (crossed silver blade lapel + metallic belt clasp + subtle astral sheen)
  for (let iy = hemY; iy <= chestTopY; iy += 1) {
    const t = (iy - waistY) / Math.max(1, chestTopY - waistY);
    const diagX = Math.round(-5 + t * 11);
    for (let dx = -16; dx <= 16; dx += 1) {
      const adx = Math.abs(dx);
      if (iy === waistY || iy === waistY + 1) {
        const isClasp = adx <= 2;
        const isCore = adx === 0;
        paintFrontCloth(
          dx,
          iy,
          isCore ? starlightBright : isClasp ? silverEdge : (iy === waistY + 1 ? silverSteel : astralIndigoLo),
          isCore ? 'glaze_gem' : isClasp ? 'forged_metal' : 'silk_trim'
        );
        paintBackCloth(dx, iy, iy === waistY + 1 ? silverSteel : astralIndigoLo, 'silk_trim');
      } else if (iy > waistY + 1 && dx === diagX) {
        paintFrontCloth(dx, iy, silverEdge, 'forged_metal');
        paintFrontCloth(dx - 1, iy, astralIndigoHi, 'woven_cloth');
      } else if (adx === 5 && iy < waistY) {
        paintFrontCloth(dx, iy, silverSteel, 'silk_trim');
      } else if (adx === 7 && iy > waistY + 2) {
        paintBackCloth(dx, iy, astralIndigoHi, 'woven_cloth');
      }
    }
  }

  // Sternum blade-star insignia + V-collar metallic trim
  const emblemY = chestTopY - 7;
  paintFrontCloth(0, emblemY, starlightBright, 'glaze_gem');
  paintFrontCloth(0, emblemY + 1, starlightCyan, 'glaze_gem');
  paintFrontCloth(0, emblemY - 1, starlightCyan, 'glaze_gem');
  paintFrontCloth(-1, emblemY, silverEdge, 'forged_metal');
  paintFrontCloth(1, emblemY, silverEdge, 'forged_metal');
  for (let k = 1; k <= 5; k += 1) {
    paintFrontCloth(-k, emblemY + 1 + k, k % 2 === 0 ? silverEdge : silverSteel, 'forged_metal');
    paintFrontCloth(k, emblemY + 1 + k, k % 2 === 0 ? silverEdge : silverSteel, 'forged_metal');
  }
  // Rear spine silver blade-line emblem
  for (let dy = -3; dy <= 3; dy += 1) {
    paintBackCloth(0, emblemY + 1 + dy, Math.abs(dy) <= 1 ? starlightCyan : silverEdge, Math.abs(dy) <= 1 ? 'glaze_gem' : 'forged_metal');
  }
  paintBackCloth(-1, emblemY + 1, silverEdge, 'forged_metal');
  paintBackCloth(1, emblemY + 1, silverEdge, 'forged_metal');

  // Sleek dark astral-slate martial boots with metallic silver toe/cuff trim (eliminates brown vamp leak, minY === 0)
  const footTopY = Math.round(Math.min(lm.kneeY - 0.06, Math.max(0.06, lm.ankleY + 0.08)) / vs);
  for (let y = 0; y <= footTopY; y += 1) {
    for (let z = 0; z < grid.dimZ; z += 1) {
      for (let x = 0; x < grid.dimX; x += 1) {
        const v = grid.get(x, y, z);
        if (!v || ((v >>> 24) & 0xff) !== leatherId) continue;
        if (y <= 1) {
          grid.set(x, y, z, bootDeep, 'tanned_leather');
        } else if (y >= footTopY - 1) {
          grid.set(x, y, z, (x + z) % 3 === 0 ? starlightCyan : silverEdge, (x + z) % 3 === 0 ? 'glaze_gem' : 'forged_metal');
        } else if (y === 3 && (z - cz) >= 10) {
          grid.set(x, y, z, silverSteel, 'forged_metal');
        } else {
          grid.set(x, y, z, bootSlate, 'tanned_leather');
        }
      }
    }
  }
}

function sculptAstralBladekinSpeciesParts(brush, lm, opts = {}) {
  const baseMeta = sculptAstralBladekinParts(brush, lm, opts);
  const grid = opts.grid;
  if (!grid) return baseMeta;

  // Register canonical 'glaze' slot alongside emissive_rune / forged_metal
  registerExtraMaterialSlots(grid, ['glaze']);

  // 1. Cool astral-silver face, symmetric LOD0/LOD1 cyan eyes, silver topknot hairpins
  const em = refineAstralFaceEyesAndTopknot(grid, lm, opts.eyeIrisHex ?? 0x38bdf8, opts.skinToneHex ?? 0xdbeafe);

  // 2. Faceted crystalline brow/temple accents & flush forearm starlight channels (0 floating voxels!)
  sculptCrystallineAccentsAndForearmChannels(grid, lm, em);

  // 3. Tailored martial tunic with metallic edge-piping & astral-slate boots (!isBaseBody)
  if (!opts.isBaseBody) {
    refineAstralMartialTunicAndBoots(grid, lm);
  }

  // 4. 100% canonical semantic materials (0 matte_voxel, 0 undeclared keys)
  canonicalizeGridMaterials(grid);
  return baseMeta;
}

const _MOD_RACE_SPEC = Object.freeze({
  assetId: ASSET_ID,
  shortId: 'astral_bladekin',
  name: 'Astral Silver-Blade Kin',
  statureMeters: 1.78,
  hasCrownHeadwear: false,
  extraHeadroomM: 0.34,
  extraHalfXM: 0.29, // even cx = 60 -> mirror-exact LOD1 eyes
  extraHalfZM: 0.56, // even corneaZ = 68 (fz = 69 ODD) -> zero LOD1 occlusion
  speciesTaxonomy: SPECIES_TAXONOMY,
  sculptSpeciesParts: sculptAstralBladekinSpeciesParts,
  defaults: Object.freeze({
    buildId: 'standard',
    facePresetId: 'steppe_heroic_01',
    hairstyleId: 'topknot_bun_05',
    eyebrowId: 'arched_refined_01',
    beardId: 'none',
    earHornAttachmentId: 'elf_pointed_01',
    tattooScarId: 'none',
    eyePupilStyle: 'glowing_core',
    skinToneHex: 0xdbeafe,
    hairColorHex: 0xe6edf5,
    eyebrowColorHex: 0x8ea1ba,
    eyeIrisHex: 0x38bdf8,
    underTunicMainHex: 0x1a3558,
    underTunicShadeHex: 0x0f223b,
    underTunicTrimHex: 0xe2e8f0,
    trouserMainHex: 0x1c283b,
    trouserShadeHex: 0x101826,
    bootHex: 0x1f2b3d,
  }),
});

const _MOD_CONTRACTS = createModularRaceContracts({
  assetId: ASSET_ID,
  facePresetId: 'steppe_heroic_01',
  statureMeters: 1.78,
  irisHex: '#38bdf8',
  eyelidHex: '#93c5fd',
  pupilStyle: 'glowing_core',
  archetype: 'agile_biped',
});

export const EYE_SOCKETS = _MOD_CONTRACTS.eyeSockets;
export const EXPRESSION_SPEC = _MOD_CONTRACTS.expressionSpec;
export const BONES = _MOD_CONTRACTS.bones;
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
  sockets: SOCKETS,
  extensionAnchors: EXTENSION_ANCHORS,
  styleVariants: STYLE_VARIANTS,
  materialKeys: CANONICAL_MATERIAL_KEYS,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
