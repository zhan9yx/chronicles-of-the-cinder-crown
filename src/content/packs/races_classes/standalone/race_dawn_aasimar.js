/**
 * @file src/content/packs/races_classes/standalone/race_dawn_aasimar.js
 * Standalone Tier C (0.010m) Rev C3 Modular V2 playable race module:
 * Dawn Crest Celestial Aasimar (`c2_rc_race_dawn_aasimar`, ref `c7_face_lampborn`).
 *
 * Pure data + VoxelCraftGrid sculpt; zero `three` imports, zero top-level grid allocation,
 * 100% canonical semantic materials on default catalog build, mirror-symmetric LOD0/LOD1
 * Option B radiant eyes, sculptural dawn-gold laurel diadem + sunburst celestial halo,
 * and tailored alabaster & dawn-gold tunic.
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
import { sculptAasimarCelestialHalo } from '../modular_parts/aasimar_parts.js';

export const PACK_ID = 'pack_c2_races_classes_builds';
export const ASSET_ID = 'c2_rc_race_dawn_aasimar';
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
  name: 'Dawn Crest Celestial Aasimar',
  nameZh: '破晓圣徽神裔阿斯莫',
  referenceFaceId: 'c7_face_lampborn',
  tier: 'C',
  revision: 'Rev C3 Modular V2',
  voxelSizeMeters: VOXEL_SIZE_METERS,
  sizeTier: 'medium',
  statureMeters: 1.78,
  footPlaneY: 0,
  hasWeldedGear: false,
  modularV2: true,
  speciesTaxonomy: SPECIES_TAXONOMY,
  tags: Object.freeze(['race', 'aasimar', 'celestial', 'medium', 'standalone', 'rev_c3']),
});

function registerExtraMaterialSlots(grid, extras) {
  let slot = 12; // 0-based index 12 -> 1-based slot 13 (first mat_slot_13)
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

function canonicalizeGridMaterials(grid, preserveHaloLegacyKeys = false) {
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
    const cur = keys[i];
    // Preserve exact halo cell material strings on hat_off/base_body for wardrobe extractAasimar contract.
    if (preserveHaloLegacyKeys && (cur === 'brass_metal' || cur === 'glaze_gem')) continue;
    const next = CANONICAL_MATERIAL_REMAP[cur];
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

function refineCelestialEyesAndFace(grid, lm, irisHex, skinToneHex, hairColorHex) {
  const cx = Math.floor(grid.dimX / 2);
  const cz = Math.floor(grid.dimZ / 2);
  const corneaId = grid._matIndexByKey?.get('eye_cornea') ?? 30;
  const lidId = grid._matIndexByKey?.get('eyelid_skin') ?? 31;
  const skinId = grid._matIndexByKey?.get('skin_living') ?? 32;
  const em = findEyeMetrics(grid, cx);
  if (!em) return null;

  const { yBot, yTop, corneaZ, fz } = em;
  const rowOpen = (y, gx) => ((grid.get(cx + gx, y, corneaZ) >>> 24) & 0xff) === corneaId;

  const sclera = 0xf4efe4;
  const scleraShade = 0xe2dac9;
  const irisCore = 0xf59e0b; // vivid sunlit amber-gold core (crisp contrast at LOD0 & LOD1!)
  const irisBright = lerpColorHex(irisHex, 0xfbbf24, 0.55);
  const irisDeep = 0xb45309;
  const catchlight = 0xfffce8;
  const upperLid = lerpColorHex(shadeColorHex(skinToneHex, 0.70), 0x4a3118, 0.76);
  const lowerLid = lerpColorHex(skinToneHex, shadeColorHex(skinToneHex, 0.84), 0.40);
  const wingCol = lerpColorHex(skinToneHex, 0x5c3e1e, 0.56);

  // Radially mirrored columns (gx = +/-2, +/-5 sclera; +/-3 innerIris; +/-4 outerIris)
  // On even cx (60) + even corneaZ (68), downsample(2) picks odd X (gx = +/-5, +/-3) on even Y -> 100% mirror-exact!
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
        const backTop = c.kind === 'sclera' ? sclera : irisCore;
        grid.set(ix, yTop, corneaZ, frontTop, 'eye_cornea');
        grid.set(ix, yTop, corneaZ - 1, backTop, 'eye_cornea');
      }
      if (rowOpen(yBot, c.gx)) {
        const frontBot = c.kind === 'sclera'
          ? sclera
          : c.kind === 'outerIris'
            ? irisDeep
            : irisBright;
        const backBot = c.kind === 'sclera' ? sclera : irisCore;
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

  // Luminous celestial cheekbone & brow-bridge highlights + refined warm-rose lip line
  const skinLit = lerpColorHex(skinToneHex, 0xfff8ef, 0.34);
  const skinCheek = lerpColorHex(skinToneHex, 0xebaa9a, 0.24);
  const lipCol = 0xc97e74;
  const lipCorner = lerpColorHex(skinToneHex, lipCol, 0.52);
  const mouthY = yBot - 6; // 161 (ODD -> zero LOD1 chin bleed!)

  for (let gx = -1; gx <= 1; gx += 1) {
    if (((grid.get(cx + gx, mouthY, fz) >>> 24) & 0xff) === skinId) {
      grid.set(cx + gx, mouthY, fz, lipCol, 'skin_living');
    }
  }
  for (const gx of [-2, 2]) {
    if (((grid.get(cx + gx, mouthY, fz) >>> 24) & 0xff) === skinId) {
      grid.set(cx + gx, mouthY, fz, lipCorner, 'skin_living');
    }
  }
  // Subtle radiant cheek & temple highlights flush on existing skin
  for (const sgn of [-1, 1]) {
    for (let dy = -3; dy <= -2; dy += 1) {
      for (let dx = 4; dx <= 6; dx += 1) {
        const ix = cx + sgn * dx;
        const iy = yBot + dy;
        for (let z = fz; z >= cz; z -= 1) {
          if (!grid.isSolid(ix, iy, z)) continue;
          if (((grid.get(ix, iy, z) >>> 24) & 0xff) === skinId) {
            grid.set(ix, iy, z, dy === -2 ? skinLit : skinCheek, 'skin_living');
          }
          break;
        }
      }
    }
  }

  // Seal temple/forehead hairline gaps strictly flush on existing zF (zero outward bulge)
  const hairMatId = grid._matIndexByKey?.get('fur') ?? 7;
  const hairShade = lerpColorHex(hairColorHex, 0xd4b04c, 0.32);
  for (let iy = yTop + 5; iy <= yTop + 8; iy += 1) {
    for (let dx = -9; dx <= 9; dx += 1) {
      const ix = cx + dx;
      for (let z = fz + 2; z >= cz + 2; z -= 1) {
        if (!grid.isSolid(ix, iy, z)) continue;
        const mid = (grid.get(ix, iy, z) >>> 24) & 0xff;
        if (mid === skinId) {
          const aboveHair = ((grid.get(ix, iy + 1, z) >>> 24) & 0xff) === hairMatId ||
            ((grid.get(ix, iy + 1, z + 1) >>> 24) & 0xff) === hairMatId;
          const sideHair = ((grid.get(ix - 1, iy, z) >>> 24) & 0xff) === hairMatId ||
            ((grid.get(ix + 1, iy, z) >>> 24) & 0xff) === hairMatId;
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

function sculptDawnLaurelDiademAndHalo(grid, lm, em, opts) {
  const cx = Math.floor(grid.dimX / 2);
  const cz = Math.floor(grid.dimZ / 2);
  const vs = VOXEL_SIZE_METERS;
  const headH = Math.max(0.18, lm.headCrownY - lm.chinY);
  const dawnGold = 0xf6c945;
  const brightGold = 0xffe066;
  const dawnCore = 0xfff8d6;
  const antiqueGold = 0xd99b26;
  const brassId = grid._matIndexByKey?.get('brass_metal') ?? 8;
  const gemId = grid._matIndexByKey?.get('glaze_gem') ?? 11;

  // 1. Replace clunky dark-orange default circlet with a delicate sculptural golden laurel diadem
  const cy = Math.round((lm.chinY + headH * 0.74) / vs);
  for (let y = cy - 1; y <= cy + 4; y += 1) {
    for (let z = cz - 14; z <= cz + 14; z += 1) {
      for (let x = cx - 13; x <= cx + 13; x += 1) {
        if (!grid.inBounds(x, y, z)) continue;
        const v = grid.get(x, y, z);
        if (!v) continue;
        const mid = (v >>> 24) & 0xff;
        if (mid === brassId || mid === gemId) {
          // Only recolor circlet cells below crown top (leave halo untouched!)
          if (y < Math.round((lm.headCrownY + 0.03) / vs)) {
            const dx = x - cx;
            const dz = z - cz;
            const isFrontCenter = Math.abs(dx) <= 1 && dz > 6 && y >= cy + 1;
            const isFrontArc = dz > 6 && Math.abs(dx) <= 6;
            const col = isFrontCenter
              ? dawnCore
              : isFrontArc && (Math.abs(dx) % 2 === 0)
                ? brightGold
                : (y === cy ? antiqueGold : dawnGold);
            grid.set(x, y, z, col, isFrontCenter ? 'glaze_gem' : 'brass_metal');
          }
        }
      }
    }
  }

  // Add subtle upward-swept sculpted golden laurel leaves flanking the diadem crest (solidly rooted)
  if (em) {
    const fz = em.fz;
    const diademY = cy + 1;
    for (const sgn of [-1, 1]) {
      const leafPts = [
        [2, 1, 0],
        [3, 1, 0],
        [4, 2, -1],
        [5, 2, -1],
        [6, 1, -2],
        [7, 2, -3],
        [8, 1, -4],
      ];
      for (const [ox, dy, dzOff] of leafPts) {
        const gx = cx + sgn * ox;
        const gy = diademY + dy;
        // Anchor directly onto front/outer surface of hair/circlet
        for (let z = fz + 2; z >= cz - 2; z -= 1) {
          if (grid.inBounds(gx, gy, z) && grid.isSolid(gx, gy, z)) {
            const targetZ = Math.min(grid.dimZ - 2, z + (ox <= 4 ? 1 : 0));
            const col = ox === 4 || ox === 7 ? dawnCore : brightGold;
            grid.set(gx, gy, targetZ, col, ox === 4 ? 'glaze_gem' : 'brass_metal');
            break;
          }
        }
      }
    }
    // Delicate central sunburst ray apex on diadem (2-vox crisp crest)
    for (let z = fz + 2; z >= cz + 4; z -= 1) {
      if (grid.inBounds(cx, diademY + 2, z) && grid.isSolid(cx, diademY + 1, z)) {
        grid.set(cx, diademY + 2, z, dawnCore, 'glaze_gem');
        grid.set(cx, diademY + 3, z, brightGold, 'brass_metal');
        break;
      }
    }
  }

  // 2. Refine floating celestial sunburst halo on default showcase so it reads solid & luminous at LOD0 AND LOD1!
  const haloCy = lm.headCrownY + 0.085;
  const haloCz = -0.04;
  const rx = 0.145;
  const rz = 0.145;
  const steps = 96;
  for (let i = 0; i < steps; i += 1) {
    const a = (i / steps) * Math.PI * 2;
    const xm = Math.cos(a) * rx;
    const zm = haloCz + Math.sin(a) * rz * 0.92;
    const ym = haloCy + Math.sin(a) * 0.035;
    const ix = Math.round(cx + xm / vs);
    const iy = Math.round(ym / vs);
    const iz = Math.round(cz + zm / vs);
    if (!grid.inBounds(ix, iy + 1, iz)) continue;
    const isFacet = i % 6 === 0;
    // 2-voxel vertical bevel so LOD1 downsample(2) never fractures the golden ring (preserve base halo writes!)
    if (!grid.isSolid(ix, iy, iz)) {
      grid.set(ix, iy, iz, isFacet ? dawnCore : brightGold, 'glaze_gem');
    }
    if (!grid.isSolid(ix, iy + 1, iz)) {
      grid.set(ix, iy + 1, iz, isFacet ? brightGold : dawnGold, 'brass_metal');
    }
    const ixIn = Math.round(cx + (xm * 0.92) / vs);
    const izIn = Math.round(cz + (haloCz + Math.sin(a) * rz * 0.85) / vs);
    if (grid.inBounds(ixIn, iy, izIn) && !grid.isSolid(ixIn, iy, izIn)) {
      grid.set(ixIn, iy, izIn, antiqueGold, 'brass_metal');
    }
  }
  // Symmetrical radiant sunburst rays rising cleanly from the rear-crown arc
  for (let k = -3; k <= 3; k += 1) {
    const a = -Math.PI * 0.5 + k * 0.24;
    const bx = Math.cos(a) * (rx + 0.010);
    const bz = haloCz + Math.sin(a) * (rz * 0.92);
    const by = haloCy + Math.sin(a) * 0.035;
    const rayH = k === 0 ? 5 : Math.abs(k) === 1 ? 4 : Math.abs(k) === 2 ? 3 : 2;
    for (let r = 0; r < rayH; r += 1) {
      const ix = Math.round(cx + (bx * (1 + r * 0.02)) / vs);
      const iy = Math.round((by + r * 0.010) / vs);
      const iz = Math.round(cz + bz / vs);
      if (grid.inBounds(ix, iy, iz) && !grid.isSolid(ix, iy, iz)) {
        const isTip = r >= rayH - 2;
        grid.set(ix, iy, iz, isTip ? dawnCore : brightGold, isTip ? 'glaze_gem' : 'brass_metal');
      }
    }
  }
}

function refineDawnTunicAndBoots(grid, lm, opts) {
  const cx = Math.floor(grid.dimX / 2);
  const cz = Math.floor(grid.dimZ / 2);
  const vs = VOXEL_SIZE_METERS;
  const clothId = grid._matIndexByKey?.get('woven_cloth') ?? 1;
  const leatherId = grid._matIndexByKey?.get('tanned_leather') ?? 3;
  const silkCol = 0xf4c84c;
  const goldCol = 0xe5a524;
  const dawnWhite = 0xfff6d1;
  const alabaster = 0xf6f8fc;
  const alabasterPleat = 0xe3eaf3;
  const alabasterShadow = 0xd3dde9;
  const bootRich = 0x6b3a1e;
  const bootDeep = 0x4a2714;
  const bootSole = 0x2b180e;
  const bootTrim = 0xe5a524;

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

  // Subtle architectural alabaster pleats + crisp golden sunburst placket on tunic (strictly flush!)
  for (let iy = hemY; iy <= chestTopY; iy += 1) {
    for (let dx = -16; dx <= 16; dx += 1) {
      const adx = Math.abs(dx);
      if (adx === 4 || adx === 9) {
        paintFrontCloth(dx, iy, alabasterPleat, 'woven_cloth');
        paintBackCloth(dx, iy, alabasterShadow, 'woven_cloth');
      } else if (iy === waistY || iy === waistY + 1) {
        const isBuckle = adx <= 2;
        const isBuckleCore = adx === 0;
        paintFrontCloth(
          dx,
          iy,
          isBuckleCore ? dawnWhite : isBuckle ? silkCol : (iy === waistY ? goldCol : silkCol),
          isBuckleCore ? 'glaze_gem' : isBuckle ? 'brass_metal' : 'silk_trim'
        );
        paintBackCloth(dx, iy, goldCol, 'silk_trim');
      }
    }
    if (iy > waistY + 2 && iy <= chestTopY - 3) {
      paintFrontCloth(0, iy, (iy % 3 === 0) ? silkCol : alabaster, (iy % 3 === 0) ? 'silk_trim' : 'woven_cloth');
    }
  }

  // Sunburst sternum crest + refined V-collar gold edging
  const emblemY = chestTopY - 8;
  paintFrontCloth(0, emblemY, dawnWhite, 'glaze_gem');
  paintFrontCloth(-1, emblemY, silkCol, 'brass_metal');
  paintFrontCloth(1, emblemY, silkCol, 'brass_metal');
  paintFrontCloth(0, emblemY + 1, silkCol, 'brass_metal');
  paintFrontCloth(0, emblemY - 1, silkCol, 'brass_metal');
  paintFrontCloth(-2, emblemY, goldCol, 'silk_trim');
  paintFrontCloth(2, emblemY, goldCol, 'silk_trim');
  for (let k = 1; k <= 6; k += 1) {
    const col = k % 2 === 0 ? silkCol : goldCol;
    const mat = k % 2 === 0 ? 'brass_metal' : 'silk_trim';
    paintFrontCloth(-k, emblemY + 1 + k, col, mat);
    paintFrontCloth(k, emblemY + 1 + k, col, mat);
  }
  // Back dorsal solar diamond motif
  for (let dy = -2; dy <= 2; dy += 1) {
    const w = 2 - Math.abs(dy);
    for (let dx = -w; dx <= w; dx += 1) {
      const isCenter = dx === 0 && dy === 0;
      paintBackCloth(dx, emblemY + 2 + dy, isCenter ? dawnWhite : silkCol, isCenter ? 'glaze_gem' : 'silk_trim');
    }
  }

  // Sleeve cuff golden piping (strictly flush on lower sleeve edge)
  const sleeveEndY = Math.round((lm.arm?.elbow?.[1] ?? lm.waistY + 0.08) / vs) + 3;
  for (let y = sleeveEndY - 2; y <= sleeveEndY; y += 1) {
    for (let z = cz - 10; z <= cz + 10; z += 1) {
      for (let x = 1; x < grid.dimX - 1; x += 1) {
        if (Math.abs(x - cx) < 16) continue;
        const v = grid.get(x, y, z);
        if (!v || ((v >>> 24) & 0xff) !== clothId) continue;
        const exposed = !grid.isSolid(x + 1, y, z) || !grid.isSolid(x - 1, y, z) ||
          !grid.isSolid(x, y, z + 1) || !grid.isSolid(x, y, z - 1);
        if (exposed) {
          grid.set(x, y, z, y === sleeveEndY - 1 ? silkCol : goldCol, 'silk_trim');
        }
      }
    }
  }

  // Harmonize full boot hull (cover inner brown vamp with refined gilded-chestnut leather, grounded at y = 0)
  const footTopY = Math.round(Math.min(lm.kneeY - 0.06, Math.max(0.06, lm.ankleY + 0.08)) / vs);
  for (let y = 0; y <= footTopY; y += 1) {
    for (let z = 0; z < grid.dimZ; z += 1) {
      for (let x = 0; x < grid.dimX; x += 1) {
        const v = grid.get(x, y, z);
        if (!v) continue;
        const mid = (v >>> 24) & 0xff;
        if (mid !== leatherId) continue;
        if (y <= 1) {
          grid.set(x, y, z, bootSole, 'tanned_leather');
        } else if (y >= footTopY - 1) {
          grid.set(x, y, z, (x + z) % 3 === 0 ? silkCol : bootTrim, 'silk_trim');
        } else {
          const isCrease = y === 4 || (z - cz) > 8;
          grid.set(x, y, z, isCrease ? bootDeep : bootRich, 'tanned_leather');
        }
      }
    }
  }
}

function sculptDawnAasimarSpeciesParts(brush, lm, opts = {}) {
  // Always invoke canonical halo sculptor first (required by audit-species-parts & extractAasimar).
  const baseHaloMeta = sculptAasimarCelestialHalo(brush, lm, {
    ...opts,
    haloGoldHex: 0xffd454,
    haloCoreHex: 0xfff6d1,
  });

  const grid = opts.grid;
  if (!grid) return baseHaloMeta;

  // 1. Mirror-symmetric LOD0/LOD1 Option B radiant eyes + serene face refinement
  const em = refineCelestialEyesAndFace(grid, lm, opts.eyeIrisHex ?? 0xffd454, opts.skinToneHex ?? 0xf3e5d8, opts.hairColorHex ?? 0xfef08a);

  // 2. Sculptural laurel diadem & enriched sunburst halo on default showcase (showHat = true)
  if (!opts.isBaseBody && opts.showHat) {
    sculptDawnLaurelDiademAndHalo(grid, lm, em, opts);
  }

  // 3. Refined alabaster & dawn-gold tailored tunic + grounded gilded chestnut boots (!isBaseBody)
  if (!opts.isBaseBody) {
    refineDawnTunicAndBoots(grid, lm, opts);
  }

  // 4. Canonical semantic material remap (preserve halo legacy key names ONLY on hat_off/base_body for extractAasimar!)
  const preserveHaloLegacy = !opts.showHat;
  canonicalizeGridMaterials(grid, preserveHaloLegacy);

  return baseHaloMeta;
}

const _MOD_RACE_SPEC = Object.freeze({
  assetId: ASSET_ID,
  shortId: 'dawn_aasimar',
  name: 'Dawn Crest Celestial Aasimar',
  statureMeters: 1.78,
  hasCrownHeadwear: true,
  extraHeadroomM: 0.42,
  extraHalfXM: 0.29, // even cx = 60 -> mirror-exact LOD1 eyes
  extraHalfZM: 0.56, // even corneaZ = 68 (fz = 69 ODD) -> zero LOD1 eyelid occlusion
  speciesTaxonomy: SPECIES_TAXONOMY,
  sculptSpeciesParts: sculptDawnAasimarSpeciesParts,
  defaults: Object.freeze({
    buildId: 'standard',
    facePresetId: 'steppe_heroic_01',
    hairstyleId: 'shoulder_waves_04',
    eyebrowId: 'arched_refined_01',
    beardId: 'none',
    earHornAttachmentId: 'human_default',
    tattooScarId: 'none',
    eyePupilStyle: 'glowing_core',
    skinToneHex: 0xf3e5d8,
    hairColorHex: 0xfbe88e,
    eyebrowColorHex: 0xb59142,
    eyeIrisHex: 0xffd454,
    underTunicMainHex: 0xf6f8fc,
    underTunicShadeHex: 0xdce4f0,
    underTunicTrimHex: 0xe5a524,
    trouserMainHex: 0xcbd5e1,
    trouserShadeHex: 0xadbcd0,
    bootHex: 0x6b3a1e,
  }),
});

const _MOD_CONTRACTS = createModularRaceContracts({
  assetId: ASSET_ID,
  facePresetId: 'steppe_heroic_01',
  statureMeters: 1.78,
  irisHex: '#ffd454',
  eyelidHex: '#dec8b4',
  pupilStyle: 'glowing_core',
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
