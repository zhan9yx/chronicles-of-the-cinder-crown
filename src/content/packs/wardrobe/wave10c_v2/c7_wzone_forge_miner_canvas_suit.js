/**
 * @file src/content/packs/wardrobe/wave10c_v2/c7_wzone_forge_miner_canvas_suit.js
 * Wave-10C V2 Handcrafted Lower Outfit (G-OPT1, L2): Forge Miner Heavy Canvas Overalls.
 * Reinforced charcoal canvas miner trousers with leather knee patches, brass brace clips, closed crotch gusset.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const MCS_ID = 'c7_wzone_forge_miner_canvas_suit';
const VS = 0.01;
const OFF = 0.025;
const MATS = Object.freeze(['fabric', 'leather', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: MCS_ID,
  entryId: MCS_ID,
  label: 'Forge Miner Canvas Overalls',
  labelZh: '锻炉矿工厚帆布背带裤',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['waist_open', 'ankle.L', 'ankle.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/dailyWorkwearSculptors.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function minerPalette(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const canvas = normalizeHexNumber(s.primary, 0x3b3d42);
  const patch = normalizeHexNumber(s.leather, 0x573b26);
  const brass = normalizeHexNumber(s.metal, 0xd4a442);
  return {
    primary: hexNumberToString(canvas),
    secondary: hexNumberToString(patch),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(patch),
    h: { canvas, dark: scaleLinearHex(canvas, 0.65), patch, brass },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = minerPalette(o);
  const g = new VoxelCraftGrid(40, 76, 36, { voxelSizeMeters: VS, materialKeys: MATS });
  const cCanvas = makeScaledPaint('silk', pal.h.canvas, VS, { blendBase: 0.45 });
  const cDark = makeScaledPaint('silk', pal.h.dark, VS, { blendBase: 0.48 });
  const cPatch = makeScaledPaint('timber', pal.h.patch, VS, { blendBase: 0.42 });
  const cBrass = makeScaledPaint('metal', pal.h.brass, VS, { blendBase: 0.24 });

  const cStitch = makeScaledPaint('silk', 0x6a717c, VS, { blendBase: 0.36 });
  const cPatchWarm = makeScaledPaint('timber', 0x7c502b, VS, { blendBase: 0.38 });

  const mx = 20;
  const mz = 18;
  // Open-waist high-rise overall with crisp stitched waist & pocket seams + BodyCage clearance
  for (let y = 50; y <= 73; y += 1) {
    const taper = y < 56 ? (56 - y) * 0.14 : 0;
    const rx = 17.4 - taper + (y >= 68 ? 0.6 : 0);
    const rz = 14.2 - taper * 0.7 + (y >= 68 ? 0.5 : 0);
    for (let z = 2; z <= 34; z += 1) {
      for (let x = 1; x <= 39; x += 1) {
        const dx = x - mx;
        const dz = z - mz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.0)) ** 2 + (dz / (rz - 2.0)) ** 2 < 1.0) continue;
        const isRivet = dz > 11 && y === 70 && (Math.abs(dx) === 7 || Math.abs(dx) === 2);
        const isBeltLine = y === 68 && dz > -15;
        const isFlySeam = dz > 10 && Math.abs(dx) <= 0 && y < 68;
        const isPocketSeam = dz > 11 && y >= 57 && y <= 65 && Math.abs(dx) >= 8 && Math.abs(dx) <= 13;
        const isPocketRim = isPocketSeam && (y === 65 || y === 57 || Math.abs(dx) === 8 || Math.abs(dx) === 13);
        const isSideSeam = Math.abs(dx) >= rx - 2.0 && Math.abs(dz) <= 1 && y % 2 === 0;
        let col = cCanvas(x, y, z);
        let mat = 1;
        if (isRivet) {
          col = cBrass(x, y, z);
          mat = 3;
        } else if (isBeltLine || isFlySeam || isPocketRim || isSideSeam) {
          col = cStitch(x, y, z);
        } else if (isPocketSeam) {
          col = cDark(x, y, z);
        }
        g.set(x, y, z, col, mat);
      }
    }
  }
  // Tapered sturdy miner trouser legs with beveled riveted leather knee guards (y=2..51)
  for (const s of [-1, 1]) {
    const lx = mx + s * 9.0;
    for (let y = 2; y <= 49; y += 1) {
      const t = y / 49;
      const rx = 6.7 + t * 2.2;
      const rz = 7.6 + t * 2.1;
      const isKnee = y >= 23 && y <= 35;
      for (let z = Math.floor(mz - rz - 2); z <= Math.ceil(mz + rz + 2); z += 1) {
        for (let x = Math.floor(lx - rx - 1); x <= Math.ceil(lx + rx + 1); x += 1) {
          const dx = x - lx;
          const dz = z - mz;
          const dOut = (dx / rx) ** 2 + (dz / rz) ** 2;
          const dIn = (dx / (rx - 2.1)) ** 2 + (dz / (rz - 2.1)) ** 2;
          if (dOut <= 1.0 && dIn >= 1.0) {
            const kDist = Math.abs(dx) + Math.abs(y - 29) * 0.65;
            const patch = isKnee && dz > 2.0 && kDist <= 5.4;
            const isPatchEdge = patch && (y === 23 || y === 35 || Math.abs(dx) >= 3.8 || kDist >= 4.4);
            const isKneeRivet = patch && (y === 25 || y === 33) && Math.abs(dx) === 3;
            const cuff = y <= 5;
            const isCuffLine = y === 6;
            const isOutseam = s * dx >= rx - 2.2 && Math.abs(dz) <= 1 && y % 2 === 0;
            let col = cCanvas(x, y, z);
            let mat = 1;
            if (isKneeRivet) {
              col = cBrass(x, y, z);
              mat = 3;
            } else if (patch) {
              col = isPatchEdge ? cPatch(x, y, z) : cPatchWarm(x, y, z);
              mat = 2;
            } else if (cuff) {
              col = cDark(x, y, z);
            } else if (isCuffLine || isOutseam) {
              col = cStitch(x, y, z);
            }
            g.set(x, y, z, col, mat);
          }
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(MCS_ID, g, {
    lodLevel: lod,
    id: MCS_ID,
    entryId: MCS_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
