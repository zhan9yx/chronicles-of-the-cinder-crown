/**
 * @file src/content/packs/wardrobe/wave15c_v2/c8_end_gear_obsidian_magmaape.js
 * Wave-15C V2 Handcrafted Upper Outfit (G-OPT1, L3): Obsidian Magma-Ape Heavy Cuirass.
 * Heavy volcanic obsidian plate cuirass with glowing magma chest fissures, massive terraced
 * basalt shoulder pauldrons, spiked gorget rim, and banded short battle sleeves.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  makeScaledPaint,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const MAGMA_ID = 'c8_end_gear_obsidian_magmaape';
const VS = 0.01;
const L3_OFF = 0.036;
const PLATE_MATS = Object.freeze(['forged_metal', 'emissive_rune', 'brass', 'leather']);
const KEEP_MASK = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: MAGMA_ID,
  entryId: MAGMA_ID,
  label: 'Obsidian Magma-Ape Heavy Cuirass',
  labelZh: '黑曜重战衣',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: L3_OFF,
  clearanceM: L3_OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'forged_metal',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'spine', 'chest',
    'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R']),
  preserveMask: KEEP_MASK,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/monsters/mh_subspecies_and_endgame_gear/endgameGearSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function magmaPalette(options) {
  const s = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const obsidian = normalizeHexNumber(s.primary, 0x222026);
  const basalt = normalizeHexNumber(s.secondary, 0x3b353c);
  const lava = normalizeHexNumber(s.accent, 0xff5a1f);
  const bronze = normalizeHexNumber(s.metal, 0xb87638);
  const hide = normalizeHexNumber(s.leather, 0x3f2419);
  return {
    primary: hexNumberToString(obsidian),
    secondary: hexNumberToString(basalt),
    accent: hexNumberToString(lava),
    metal: hexNumberToString(bronze),
    leather: hexNumberToString(hide),
    p: { obsidian, basalt, lava, emberCore: scaleLinearHex(lava, 1.35), bronze, hide },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = magmaPalette(o);

  const g = new VoxelCraftGrid(84, 62, 50, { voxelSizeMeters: VS, materialKeys: PLATE_MATS });
  const cObs = makeScaledPaint('metal', pal.p.obsidian, VS, { blendBase: 0.34 });
  const cBas = makeScaledPaint('ashlar', pal.p.basalt, VS, { blendBase: 0.42 });
  const cLava = makeScaledPaint('glaze', pal.p.lava, VS, { blendBase: 0.24 });
  const cEmber = makeScaledPaint('glaze', pal.p.emberCore, VS, { blendBase: 0.18 });
  const cBrz = makeScaledPaint('metal', pal.p.bronze, VS, { blendBase: 0.26 });
  const cHide = makeScaledPaint('timber', pal.p.hide, VS, { blendBase: 0.44 });

  const cx = 42;
  const cz = 25;
  const put = (x, y, z, col, mat) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 82 && iy >= 2 && iy < 60 && iz >= 2 && iz < 48) g.set(ix, iy, iz, col, mat);
  };

  // Heavy muscular obsidian cuirass (y=8..54) with clear interior ray at (cx, cz)
  for (let y = 8; y <= 54; y += 1) {
    let rx;
    let rz;
    let wall = 3.0;
    if (y <= 19) {
      // Segmented abdominal faulds
      const step = (y % 4 === 0) ? -0.6 : 0;
      rx = 19.6 + step;
      rz = 15.2 + step * 0.7;
      wall = 2.6;
    } else if (y <= 46) {
      // Broad barrel-chested magma-ape torso
      const f = (y - 19) / 27;
      rx = 19.4 + Math.sin(f * Math.PI * 0.75) * 4.2;
      rz = 15.2 + Math.sin(f * Math.PI * 0.7) * 3.0;
      wall = 3.2;
    } else {
      // Heavy sloped obsidian gorget
      const f = (y - 46) / 8;
      rx = 23.0 * (1 - f * 0.44);
      rz = 17.6 * (1 - f * 0.34);
      wall = 3.4;
    }

    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qo = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qi = (dx / Math.max(4, rx - wall)) ** 2 + (dz / Math.max(4, rz - wall)) ** 2;
        if (qo > 1.0 || qi < 1.0) continue;

        // Glowing jagged magma fissure veins across chest and dorsal plates
        const chestCrack = dz > 4 && y >= 24 && y <= 46 && Math.abs(Math.abs(dx) - (y - 26) * 0.55) <= 1.25;
        const backCrack = dz < -5 && y >= 22 && y <= 48 && Math.abs(dx - Math.sin(y * 0.35) * 4.0) <= 1.3;
        const fauldSeam = y <= 19 && (y % 4 === 0);
        const gorgetRim = y >= 52;

        if (chestCrack || backCrack) {
          const core = Math.abs(dx) < 3 || y === 35;
          put(x, y, z, core ? cEmber(x, y, z) : cLava(x, y, z), 2);
        } else if (gorgetRim || (y === 20)) {
          put(x, y, z, cBrz(x, y, z), 3);
        } else if (fauldSeam) {
          put(x, y, z, cHide(x, y, z), 4);
        } else {
          const isFacet = ((Math.floor(x / 3) + Math.floor(y / 3)) % 2) === 0;
          put(x, y, z, isFacet ? cObs(x, y, z) : cBas(x, y, z), 1);
        }
      }
    }
  }

  // Carve genuine open armhole apertures through torso flank walls aligned with short bicep sleeves
  for (const sgn of [-1, 1]) {
    for (let y = 37; y <= 49; y += 1) {
      for (let z = cz - 6; z <= cz + 6; z += 1) {
        const dy = (y - 43.0) / 4.2;
        const dz = (z - cz) / 4.6;
        if (dy * dy + dz * dz > 1.0) continue;
        for (let xOff = 15; xOff <= 26; xOff += 1) {
          const gx = cx + sgn * xOff;
          if (g.inBounds(gx, y, z)) g.clear(gx, y, z);
        }
      }
    }
  }

  // Massive terraced volcanic pauldrons + heavy bicep armor cuffs
  for (const sgn of [-1, 1]) {
    // 3-tier overlapping basalt shoulder dome arched strictly above the armhole bore
    for (let tier = 0; tier < 3; tier += 1) {
      const yMin = 44 + tier * 3;
      const yMax = 49 + tier * 3;
      const px0 = cx + sgn * (21.5 + tier * 2.4);
      const radX = 6.2 - tier * 0.6;
      const radZ = 9.2 - tier * 1.0;
      for (let y = yMin; y <= yMax; y += 1) {
        const fy = (y - yMin) / Math.max(1, yMax - yMin);
        for (let dz = -Math.ceil(radZ); dz <= Math.ceil(radZ); dz += 1) {
          for (let dx = -Math.ceil(radX); dx <= Math.ceil(radX); dx += 1) {
            const d2 = (dx / radX) ** 2 + (dz / radZ) ** 2 + (fy * 0.65) ** 2;
            if (d2 > 1.0 || d2 < 0.48) continue;
            const gx = px0 + dx;
            const gz = cz + dz;
            const magmaEdge = y === yMin;
            put(gx, y, gz, magmaEdge ? cLava(gx, y, gz) : (tier === 2 ? cObs(gx, y, gz) : cBas(gx, y, gz)), magmaEdge ? 2 : 1);
          }
        }
      }
    }

    // Short muscular armored upper-arm guard sleeves
    for (let s = 0; s <= 15; s += 1) {
      const f = s / 15;
      const ax = cx + sgn * (21.2 + f * 10.5);
      const ay = 43.0 - f * 13.5;
      const r = 6.2 - f * 0.7;
      for (let a = 0; a < 56; a += 1) {
        const ang = (a / 56) * Math.PI * 2;
        const px = ax + sgn * Math.cos(ang) * r * 0.58;
        const py = ay + Math.cos(ang) * r * 0.78;
        const pz = cz + Math.sin(ang) * r;
        const cuffTrim = s >= 13;
        put(px, py, pz, cuffTrim ? cBrz(px, py, pz) : cObs(px, py, pz), cuffTrim ? 3 : 1);
      }
    }

    // Re-carve clean open tunnel bore from torso interior straight through shoulder into upper bicep sleeve
    for (let s = 0; s <= 6; s += 1) {
      const f = s / 15;
      const bx = cx + sgn * (15.0 + s * 1.4);
      const by = 43.0 - f * 4.0;
      for (let y = Math.floor(by - 4); y <= Math.ceil(by + 4); y += 1) {
        for (let z = cz - 5; z <= cz + 5; z += 1) {
          const dy = (y - by) / 3.8;
          const dz = (z - cz) / 4.2;
          if (dy * dy + dz * dz <= 1.0 && g.inBounds(Math.round(bx), y, z)) {
            g.clear(Math.round(bx), y, z);
          }
        }
      }
    }
    // Keep inner torso wall passage cleanly open between xOff=14..27
    for (let y = 38; y <= 46; y += 1) {
      for (let z = cz - 5; z <= cz + 5; z += 1) {
        const dy = (y - 42.0) / 3.8;
        const dz = (z - cz) / 4.2;
        if (dy * dy + dz * dz > 1.0) continue;
        for (let xOff = 14; xOff <= 27; xOff += 1) {
          const gx = cx + sgn * xOff;
          if (g.inBounds(gx, y, z)) g.clear(gx, y, z);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(MAGMA_ID, g, {
    lodLevel: lod,
    id: MAGMA_ID,
    entryId: MAGMA_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: L3_OFF,
    clearanceM: L3_OFF,
    optTier: 'G-OPT1',
    materialId: 'forged_metal',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });

  return {
    ...handle,
    grid: g,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: PLATE_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
