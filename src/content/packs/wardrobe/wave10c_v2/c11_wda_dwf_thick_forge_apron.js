/**
 * @file src/content/packs/wardrobe/wave10c_v2/c11_wda_dwf_thick_forge_apron.js
 * Wave-10C V2 Handcrafted Lower Outfit (G-OPT1, L3): Dwarf Thick Forge Apron.
 * Heavy riveted oxhide smithing apron wrapping waist with lower thigh shield panels, tool pocket, brass rivets.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const DFA_ID = 'c11_wda_dwf_thick_forge_apron';
const VS = 0.01;
const OFF = 0.038;
const MATS = Object.freeze(['leather', 'brass', 'iron']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: DFA_ID,
  entryId: DFA_ID,
  label: 'Dwarf Thick Forge Apron',
  labelZh: '矮人厚革锻炉皮围裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['waist_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function forgeColors(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const hide = normalizeHexNumber(s.leather, 0x4b2b1a);
  const soot = normalizeHexNumber(s.secondary, 0x261e1b);
  const brass = normalizeHexNumber(s.metal, 0xd4a23c);
  return {
    primary: hexNumberToString(hide),
    secondary: hexNumberToString(soot),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(hide),
    p: { hide, soot, brass, iron: 0x5c6169 },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = forgeColors(o);
  const g = new VoxelCraftGrid(44, 56, 40, { voxelSizeMeters: VS, materialKeys: MATS });
  const cHide = makeScaledPaint('timber', pal.p.hide, VS, { blendBase: 0.42 });
  const cSoot = makeScaledPaint('timber', pal.p.soot, VS, { blendBase: 0.48 });
  const cBrass = makeScaledPaint('metal', pal.p.brass, VS, { blendBase: 0.24 });
  const cIron = makeScaledPaint('metal', pal.p.iron, VS, { blendBase: 0.28 });

  const cx = 22;
  const cz = 20;
  // Thick waist belt ring (y=46..51) clear of pelvis
  for (let y = 46; y <= 51; y += 1) {
    for (let z = 2; z <= 38; z += 1) {
      for (let x = 2; x <= 42; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / 18.2) ** 2 + (dz / 15.0) ** 2 > 1.0) continue;
        if ((dx / 15.8) ** 2 + (dz / 12.6) ** 2 < 1.0) continue;
        const isBuckle = dz > 10 && Math.abs(dx) <= 2.6 && y >= 47 && y <= 50;
        g.set(x, y, z, isBuckle ? cBrass(x, y, z) : cSoot(x, y, z), isBuckle ? 2 : 1);
      }
    }
  }
  const cTrim = makeScaledPaint('timber', scaleLinearHex(pal.p.hide, 1.38), VS, { blendBase: 0.36 });
  // Heavy front leather apron shield + side wraps (y=4..47)
  for (let y = 4; y <= 47; y += 1) {
    const f = (47 - y) / 43;
    const w = 13.8 + f * 3.0;
    for (let x = Math.floor(cx - w); x <= Math.ceil(cx + w); x += 1) {
      const dx = x - cx;
      const zCurve = Math.round(cz + 14.2 - (dx * dx) / 30);
      for (let t = 0; t < 3; t += 1) {
        const z = zCurve + t;
        if (z >= 38) continue;
        const isHem = y <= 7;
        const isTopRivet = y === 45 && (Math.abs(dx) % 5 === 0) && t === 2;
        const isHemRivet = y === 6 && (Math.abs(dx) % 5 === 0) && t === 2;
        const isSideTrim = Math.abs(Math.abs(dx) - Math.floor(w)) <= 0 && t === 2;
        const isRivet = isTopRivet || isHemRivet;
        let col = cHide(x, y, z);
        let mat = 1;
        if (isRivet) {
          col = cBrass(x, y, z);
          mat = 2;
        } else if (isHem) {
          col = cSoot(x, y, z);
        } else if (isSideTrim && y % 2 === 0) {
          col = cTrim(x, y, z);
        }
        g.set(x, y, z, col, mat);
      }
      // Sculpted raised front tool pocket (y=26..37, |dx|<=6) with flap, center divider & brass rivets
      if (y >= 26 && y <= 37 && Math.abs(dx) <= 6) {
        const zP = zCurve + 3;
        if (zP < 39) {
          const isFlap = y >= 34 && y <= 37;
          const isFlapEdge = y === 34 && Math.abs(dx) <= 6;
          const isBorder = y === 26 || Math.abs(dx) === 6;
          const isDivider = dx === 0 && y < 34;
          const isCornerRivet = (y === 36 && (Math.abs(dx) === 5 || dx === 0)) || (y === 27 && Math.abs(dx) === 5);
          let pCol = isFlap ? cTrim(x, y, zP) : cSoot(x, y, zP);
          let pMat = 1;
          if (isCornerRivet) {
            pCol = cBrass(x, y, zP);
            pMat = 2;
          } else if (isFlapEdge || (isBorder && (x + y) % 2 === 0) || isDivider) {
            pCol = cTrim(x, y, zP);
          }
          g.set(x, y, zP, pCol, pMat);
          // Overlapping front pocket flap lip on top row
          if (isFlap && Math.abs(dx) <= 5 && zP + 1 < 40) {
            g.set(x, y, zP + 1, (y === 35 && dx === 0) ? cBrass(x, y, zP + 1) : cTrim(x, y, zP + 1), (y === 35 && dx === 0) ? 2 : 1);
          }
        }
      }
      // Right-hip forged smithing tool loop (y=40..44, dx=8..11)
      if (y >= 40 && y <= 44 && dx >= 8 && dx <= 11) {
        const zL = zCurve + 3;
        const isLoopBar = y === 40 || y === 44 || dx === 8 || dx === 11;
        if (isLoopBar && zL < 39) {
          const isBrassRing = dx === 9 || dx === 10;
          g.set(x, y, zL, isBrassRing && y === 40 ? cBrass(x, y, zL) : cIron(x, y, zL), isBrassRing && y === 40 ? 2 : 3);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(DFA_ID, g, {
    lodLevel: lod,
    id: DFA_ID,
    entryId: DFA_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 3,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT1',
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
