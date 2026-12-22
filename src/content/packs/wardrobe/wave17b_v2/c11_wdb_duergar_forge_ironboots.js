/**
 * @file src/content/packs/wardrobe/wave17b_v2/c11_wdb_duergar_forge_ironboots.js
 * Wave-17B V2 Handcrafted Paired Footwear (G-OPT1, L2): Duergar Smelter Thick-Sole Ironcap Boots.
 * Heavy lugged smelter boots with broad flanged iron anvil toe-caps, solid closed heel counter,
 * riveted iron shin greave plates, outer ankle guards, and taller notched armored forge cuffs.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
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

const FI_ID = 'c11_wdb_duergar_forge_ironboots';
const U = 0.01;
const OFF = 0.025;
const FI_MATS = Object.freeze(['iron', 'leather', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: FI_ID,
  entryId: FI_ID,
  label: 'Duergar Smelter Thick-Sole Ironcap Boots',
  labelZh: '灰矮人熔炉厚底铁头靴',
  hostSlot: 'footwear_shoes',
  slot: 'footwear_shoes',
  mountSlots: Object.freeze(['foot.L', 'foot.R']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'iron',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['shin.L', 'shin.R', 'foot.L', 'foot.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['FOOT_L', 'FOOT_R']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['calf.L', 'calf.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 2,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function ironbootPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const iron = normalizeHexNumber(s.metal, 0x3b4046);
  const hide = normalizeHexNumber(s.leather, 0x3a261e);
  const brass = normalizeHexNumber(s.accent, 0xc7923a);
  return {
    primary: hexNumberToString(iron),
    secondary: hexNumberToString(hide),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(iron),
    leather: hexNumberToString(hide),
    k: { iron, ironHi: scaleLinearHex(iron, 1.38), ironDk: scaleLinearHex(iron, 0.72), hide, brass },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = ironbootPalette(o);

  const vg = new VoxelCraftGrid(54, 42, 42, { voxelSizeMeters: U, materialKeys: FI_MATS });
  const cFe = makeScaledPaint('metal', pal.k.iron, U, { blendBase: 0.28 });
  const cFeH = makeScaledPaint('metal', pal.k.ironHi, U, { blendBase: 0.24 });
  const cFeD = makeScaledPaint('metal', pal.k.ironDk, U, { blendBase: 0.34 });
  const cHide = makeScaledPaint('timber', pal.k.hide, U, { blendBase: 0.44 });
  const cBr = makeScaledPaint('metal', pal.k.brass, U, { blendBase: 0.22 });

  const set = (x, y, z, c, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 1 && ix < 53 && iy >= 0 && iy < 41 && iz >= 1 && iz < 41) vg.set(ix, iy, iz, c, m);
  };

  for (const sgn of [-1, 1]) {
    const cx = 27 + sgn * 11.4;
    // Extra-thick 5cm flanged lugged forge sole (y=0..4) with broad smelter welt
    for (let z = 5; z <= 36; z += 1) {
      const f = (z - 5) / 31;
      const hw = f < 0.72 ? 5.6 : (f < 0.90 ? 6.0 : Math.max(3.6, 6.0 - (f - 0.90) * 14.0));
      const lug = (z % 4 < 2);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x += 1) {
        if (lug) set(x, 0, z, cFeD(x, 0, z), 1);
        set(x, 1, z, cFe(x, 1, z), 1);
        set(x, 2, z, cFe(x, 2, z), 1);
        set(x, 3, z, Math.abs(x - cx) >= hw - 0.8 ? cBr(x, 3, z) : cHide(x, 3, z), Math.abs(x - cx) >= hw - 0.8 ? 3 : 2);
        if (z <= 34) set(x, 4, z, cHide(x, 4, z), 2);
      }
    }

    // Broad flanged forged anvil toe-cap & solid closed heel counter (y=4..14)
    for (let z = 6; z <= 36; z += 1) {
      const f = (z - 6) / 30;
      const flange = z >= 21 && z <= 34 ? 0.9 : 0.0;
      const hw = (f < 0.74 ? 5.0 : Math.max(3.4, 5.0 - (f - 0.74) * 5.6)) + flange;
      const topY = f > 0.62
        ? Math.round(9.8 * (1 - ((f - 0.62) / 0.38) ** 1.8) + 4.5)
        : 13.5;
      const isToeCap = z >= 20;
      for (let y = 4; y <= topY; y += 1) {
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x += 1) {
          // Keep interior hollow ONLY inside mid-foot cavity; z <= 8 stays solidly closed!
          if (Math.abs(x - cx) < hw - 1.8 && y < topY - 1 && z > 8 && z < 32) continue;
          const isFlangeLip = z >= 20 && z <= 22 && (Math.abs(x - cx) >= hw - 1.1 || y === topY);
          const isRivet = (isToeCap && z === 21 && (y % 2 === 0)) || (z === 33 && Math.abs(x - cx) <= 2 && y === 7);
          const isAnvilRidge = isToeCap && Math.abs(x - cx) <= 1.1 && y >= topY - 1;
          let col = cHide(x, y, z);
          let mat = 2;
          if (isRivet) { col = cBr(x, y, z); mat = 3; }
          else if (isAnvilRidge || isFlangeLip) { col = cFeH(x, y, z); mat = 1; }
          else if (isToeCap) { col = y === topY ? cFeH(x, y, z) : cFe(x, y, z); mat = 1; }
          else if (z <= 8) { col = y <= 7 ? cFe(x, y, z) : cHide(x, y, z); mat = y <= 7 ? 1 : 2; }
          set(x, y, z, col, mat);
        }
      }
    }

    // Thick forged iron heel bumper guard & brass bolt band (z=4..8, y=3..11)
    for (let y = 3; y <= 11; y += 1) {
      for (let x = Math.floor(cx - 4.4); x <= Math.ceil(cx + 4.4); x += 1) {
        const bolt = y === 8 && (Math.abs(x - cx) === 3 || Math.abs(x - cx) <= 0.5);
        set(x, y, 5, bolt ? cBr(x, y, 5) : cFe(x, y, 5), bolt ? 3 : 1);
        if (y <= 7 && Math.abs(x - cx) <= 3.2) set(x, y, 4, cFeD(x, y, 4), 1);
      }
    }

    // Upward-flared anvil toe bumper prow (z=35..37, y=2..6)
    for (let x = Math.floor(cx - 3.6); x <= Math.ceil(cx + 3.6); x += 1) {
      for (let y = 2; y <= 6; y += 1) {
        set(x, y, 36, y === 6 ? cBr(x, y, 36) : cFeH(x, y, 36), y === 6 ? 3 : 1);
        if (y >= 3 && y <= 5 && Math.abs(x - cx) <= 2.6) set(x, y, 37, cFe(x, y, 37), 1);
      }
    }

    // Broad armored forge calf cuff (y=11..35) with notched tall knee lip in front & flanged side plates
    for (let y = 11; y <= 35; y += 1) {
      const flared = y >= 27;
      const rx = 5.6 + (flared ? 1.2 : 0) + (y >= 32 ? 0.5 : 0);
      const rz = 5.6 + (flared ? 1.1 : 0);
      for (let z = Math.floor(13 - rz - 1); z <= Math.ceil(13 + rz + 1); z += 1) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
          const dx = x - cx;
          const dz = z - 13;
          // Taller notched armored cuff: back dips to y=30, outer sides notch at y=33, front rises to y=35
          if (y > 30 && dz < -1.5) continue;
          if (y > 32 && Math.abs(dx) > 3.2 && dz < 1.5) continue;
          if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
          if ((dx / (rx - 2.1)) ** 2 + (dz / (rz - 2.1)) ** 2 < 1.0) continue;
          const isTopRim = (y >= 33 && dz >= 0) || (y === 30 && dz < -1.5) || (y === 32 && Math.abs(dx) > 3.2 && dz < 1.5);
          const strap = y === 17 || y === 18 || y === 26 || y === 27;
          const brassBuckle = (strap || isTopRim) && Math.abs(dx - sgn * rx) <= 1.3 && Math.abs(dz) <= 1.4;
          set(x, y, z, brassBuckle ? cBr(x, y, z) : (isTopRim || strap ? cFeH(x, y, z) : cHide(x, y, z)), brassBuckle ? 3 : (isTopRim || strap ? 1 : 2));
        }
      }
    }

    // Thick riveted front iron shin greave plate (z=18..22, y=13..37) rising above the notched cuff
    for (let y = 13; y <= 37; y += 1) {
      const f = (y - 13) / 24;
      const halfW = y >= 33 ? Math.max(2.0, 4.4 - (y - 33) * 0.7) : (f > 0.6 ? 4.8 : 4.2);
      const pz = y >= 27 ? 20 : 19;
      for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x += 1) {
        const dx = Math.abs(x - cx);
        const bulge = dx <= 1.6 ? 1 : 0;
        const isEdge = dx >= halfW - 0.9 || y === 13 || y === 37 || y === 26;
        const isRivet = (y === 16 || y === 22 || y === 30) && Math.abs(dx - (halfW - 1.2)) <= 0.6;
        set(x, y, pz + bulge, isRivet ? cBr(x, y, pz + bulge) : (isEdge ? cFeH(x, y, pz + bulge) : cFe(x, y, pz + bulge)), isRivet ? 3 : 1);
        if (dx <= 2.2) set(x, y, pz, cFe(x, y, pz), 1);
      }
    }

    // Projecting outer flanged iron shin-wings & ankle guard blocks
    for (let y = 10; y <= 29; y += 1) {
      const isBand = y === 10 || y === 11 || y === 18 || y === 27 || y === 28;
      const ext = isBand ? 1.8 : 1.0;
      const wx = cx + sgn * (5.8 + ext);
      for (let dz = -2; dz <= 2; dz += 1) {
        const isRivet = (y === 14 || y === 23) && dz === 0;
        set(wx, y, 13 + dz, isRivet ? cBr(wx, y, 13 + dz) : (isBand ? cFeH(wx, y, 13 + dz) : cFe(wx, y, 13 + dz)), isRivet ? 3 : 1);
        set(wx - sgn, y, 13 + dz, cFeD(wx - sgn, y, 13 + dz), 1);
      }
    }
  }

  const h = buildCraftAssetHandle(FI_ID, vg, {
    lodLevel: lod,
    id: FI_ID,
    entryId: FI_ID,
    slot: 'footwear_shoes',
    hostSlot: 'footwear_shoes',
    mountSlots: ['foot.L', 'foot.R'],
    layer: 2,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT1',
    materialId: 'iron',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return { ...h, grid: vg, materialKeys: FI_MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U }, meta: { ...ASSET_ENTRY, voxelSizeMeters: U } };
}

export function buildVisual(options = {}) { return build(options); }
export default ASSET_ENTRY;
