/**
 * @file src/content/packs/wardrobe/wave15a_v2/c11_wdb_duergar_obsidian_workcoat.js
 * Wave-15A V2 Handcrafted Upper Outfit (G-OPT1, L3): Duergar Obsidian Workcoat.
 * Heavy foundry workcoat in obsidian-charcoal wool and oiled leather with riveted shoulder yokes,
 * double-breasted brass clasps, high furnace collar, tool belt, and solid articulated coat sleeves.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const COAT_ID = 'c11_wdb_duergar_obsidian_workcoat';
const V_SIZE = 0.01;
const GAP_M = 0.036;
const COAT_MATS = Object.freeze(['fabric', 'leather', 'iron', 'brass']);
const SAFE_PARTS = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: COAT_ID,
  entryId: COAT_ID,
  label: 'Duergar Obsidian Workcoat',
  labelZh: '灰矮人黑曜工装大衣',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: GAP_M,
  clearanceM: GAP_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: V_SIZE,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R',
    'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: SAFE_PARTS,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function foundrySwatches(options) {
  const p = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const obsidian = normalizeHexNumber(p.primary, 0x262930);
  const slate = normalizeHexNumber(p.secondary, 0x424752);
  const leather = normalizeHexNumber(p.leather, 0x4b3326);
  const brass = normalizeHexNumber(p.metal, 0xc7923e);
  const ember = normalizeHexNumber(p.accent, 0xa84828);
  return {
    primary: hexNumberToString(obsidian),
    secondary: hexNumberToString(slate),
    accent: hexNumberToString(ember),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(leather),
    c: { obsidian, obsidianHi: scaleLinearHex(obsidian, 1.32), slate, leather, brass, ember },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = foundrySwatches(o);

  const grid = new VoxelCraftGrid(78, 66, 48, { voxelSizeMeters: V_SIZE, materialKeys: COAT_MATS });
  const cObs = makeScaledPaint('silk', pal.c.obsidian, V_SIZE, { blendBase: 0.45 });
  const cObsHi = makeScaledPaint('silk', pal.c.obsidianHi, V_SIZE, { blendBase: 0.42 });
  const cSlate = makeScaledPaint('metal', pal.c.slate, V_SIZE, { blendBase: 0.34 });
  const cHide = makeScaledPaint('timber', pal.c.leather, V_SIZE, { blendBase: 0.44 });
  const cBrass = makeScaledPaint('metal', pal.c.brass, V_SIZE, { blendBase: 0.24 });

  const cx = 39;
  const cz = 24;
  const setV = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 76 && iy >= 2 && iy < 64 && iz >= 2 && iz < 46) grid.set(ix, iy, iz, col, m);
  };

  // Heavy double-breasted foundry coat torso (y=6..58) with clear open vertical interior ray
  for (let y = 6; y <= 58; y += 1) {
    let rx = 18.8;
    let rz = 13.8;
    if (y < 24) {
      const f = (24 - y) / 18;
      rx = 18.2 + f * 3.6;
      rz = 13.4 + f * 2.4;
    } else if (y <= 29) {
      rx = 17.6;
      rz = 13.0;
    } else if (y >= 52) {
      const f = (y - 52) / 6;
      rx = 20.6 - f * 8.2;
      rz = 14.8 - f * 4.4;
    } else {
      const f = (y - 29) / 23;
      rx = 17.8 + f * 2.8;
      rz = 13.2 + f * 1.6;
    }
    const wall = y >= 51 ? 3.2 : 2.5;
    for (let z = Math.floor(cz - rz - 2); z <= Math.ceil(cz + rz + 2); z += 1) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qOut = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qIn = (dx / Math.max(4, rx - wall)) ** 2 + (dz / Math.max(4, rz - wall)) ** 2;
        if (qOut > 1.0 || qIn < 1.0) continue;
        // Front center coat overlap parting near hem
        if (y <= 14 && dz > 8 && Math.abs(dx) <= 1.2) continue;
        const isYoke = y >= 47 && y <= 54;
        const isBelt = y >= 25 && y <= 29;
        const isLapel = dz > 7 && y >= 30 && y <= 50 && Math.abs(dx - 3.5) <= 1.6;
        const isClasp = dz > 9 && (y === 34 || y === 40 || y === 46) && Math.abs(dx - 3.5) <= 1.8;
        const isBuckle = isBelt && dz > 9 && Math.abs(dx) <= 2.4;
        const isHemTrim = y <= 8;
        if (isClasp || isBuckle) {
          setV(x, y, z, cBrass(x, y, z), 4);
        } else if (isBelt || isHemTrim) {
          setV(x, y, z, cHide(x, y, z), 2);
        } else if (isYoke) {
          const rivet = (y === 48 || y === 52) && Math.abs(dx) % 5 === 0;
          setV(x, y, z, rivet ? cBrass(x, y, z) : cSlate(x, y, z), rivet ? 4 : 3);
        } else if (isLapel) {
          setV(x, y, z, cObsHi(x, y, z), 1);
        } else {
          setV(x, y, z, (x + y) % 5 === 0 ? cObsHi(x, y, z) : cObs(x, y, z), 1);
        }
      }
    }
  }

  // High furnace stand-collar wrapping neck (y=56..61, open front notch)
  for (let y = 56; y <= 61; y += 1) {
    const rcX = 11.4;
    const rcZ = 10.2;
    const angSteps = Math.ceil((2 * Math.PI * 12) / 0.35);
    for (let i = 0; i < angSteps; i += 1) {
      const a = (i / angSteps) * Math.PI * 2;
      if (Math.sin(a) > 0.72) continue;
      for (let w = 0; w < 2; w += 1) {
        const px = cx + Math.cos(a) * (rcX - w * 1.0);
        const pz = cz + Math.sin(a) * (rcZ - w * 1.0);
        setV(px, y, pz, y === 61 ? cBrass(px, y, pz) : cHide(px, y, pz), y === 61 ? 4 : 2);
      }
    }
  }

  // Solid heavy foundry sleeves with cuffed leather gauntlets (no torus rings)
  for (const sgn of [-1, 1]) {
    for (let s = 0; s <= 28; s += 1) {
      const t = s / 28;
      const sx = cx + sgn * (19.0 + t * 14.5);
      const sy = 49.5 - t * 21.0;
      const sz = cz + t * 2.4;
      const rad = 5.4 - t * 1.1;
      const ringN = Math.ceil((2 * Math.PI * rad) / 0.35);
      for (let i = 0; i < ringN; i += 1) {
        const ang = (i / ringN) * Math.PI * 2;
        for (let th = 0; th < 2; th += 1) {
          const rr = rad - th * 0.9;
          const px = sx + sgn * Math.cos(ang) * rr * 0.65;
          const py = sy + Math.cos(ang) * rr * 0.75;
          const pz = sz + Math.sin(ang) * rr;
          const isCuff = t > 0.8;
          const isStud = isCuff && s === 25 && i % 8 === 0;
          setV(px, py, pz, isStud ? cBrass(px, py, pz) : (isCuff ? cHide(px, py, pz) : cObs(px, py, pz)), isStud ? 4 : isCuff ? 2 : 1);
        }
      }
    }
  }

  // Carve hollow armhole bores connecting torso interior directly into both sleeve tubes (preserving shoulder yoke)
  for (const sgn of [-1, 1]) {
    for (let s = -6; s <= 4; s += 0.5) {
      const t = s / 28;
      const sx = cx + sgn * (19.0 + t * 14.5);
      const sy = 47.5 - t * 21.0;
      const sz = cz + t * 2.4;
      const bore = 2.6;
      for (let dy = -3; dy <= 3; dy += 1) {
        for (let dz = -3; dz <= 3; dz += 1) {
          for (let dx = -2; dx <= 2; dx += 1) {
            if (Math.hypot(dy, dz) <= bore) {
              const ix = Math.round(sx + dx);
              const iy = Math.round(sy + dy);
              const iz = Math.round(sz + dz);
              if (ix >= 2 && ix < 76 && iy >= 2 && iy <= 49 && iz >= 2 && iz < 46) grid.clear(ix, iy, iz);
            }
          }
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(COAT_ID, grid, {
    lodLevel: lod,
    id: COAT_ID,
    entryId: COAT_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: GAP_M,
    clearanceM: GAP_M,
    optTier: 'G-OPT1',
    hasSplitSkirt: false,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_SIZE },
  });

  return {
    ...handle,
    grid,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: COAT_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_SIZE },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: V_SIZE },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
