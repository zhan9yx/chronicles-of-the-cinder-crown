/**
 * @file src/content/packs/wardrobe/wave15a_v2/c8_end_gear_rimefeather_nightstrigid.js
 * Wave-15A V2 Handcrafted Cloak Backpiece (G-OPT13, L4): Rimefeather Nightstrigid Cloak.
 * Endgame frost-owl mantle in midnight indigo plumage with jagged rime-crystal shoulder horns,
 * glowing ice-cyan feather tips, and silver moon-disc throat clasp.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const RIME_ID = 'c8_end_gear_rimefeather_nightstrigid';
const VS = 0.01;
const GAP = 0.064;
const RIME_MATS = Object.freeze(['feather', 'glaze', 'metal', 'fur']);
const PROTECT = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const RIME_CLOTH = Object.freeze([Object.freeze({
  id: 'rimefeather_wing_drape',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  anchorOffset: Object.freeze([0, 0.01, -0.10]),
  widthM: 0.52,
  heightM: 0.58,
  pinnedEdge: 'top',
  gridSize: Object.freeze([9, 10]),
  thicknessM: 0.016,
  minClearanceM: 0.058,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso', 'pelvis']),
  stiffness: 0.70,
  damping: 0.25,
  windDrag: 0.38,
  materialId: 'feather',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: RIME_ID,
  entryId: RIME_ID,
  label: 'Rimefeather Nightstrigid Cloak',
  labelZh: '霜羽夜枭终极披风',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VS,
  materialId: 'feather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: PROTECT,
  declaredOpenings: Object.freeze(['neck_ring', 'front_open', 'serrated_hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: RIME_CLOTH,
  sourceRefPath: 'src/content/packs/monsters/mh_subspecies_and_endgame_gear/endgameGearSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function rimeColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const indigo = normalizeHexNumber(s.primary, 0x1d2846);
  const frost = normalizeHexNumber(s.accent, 0x8ce2f8);
  const snow = normalizeHexNumber(s.secondary, 0xdbe9f4);
  const silver = normalizeHexNumber(s.metal, 0xc2d0dc);
  return {
    primary: hexNumberToString(indigo),
    secondary: hexNumberToString(snow),
    accent: hexNumberToString(frost),
    metal: hexNumberToString(silver),
    leather: hexNumberToString(0x283044),
    c: { indigo, indigoHi: scaleLinearHex(indigo, 1.45), frost, snow, silver },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = rimeColors(o);
  const g = new VoxelCraftGrid(64, 66, 46, { voxelSizeMeters: VS, materialKeys: RIME_MATS });

  const cInd = makeScaledPaint('feather', pal.c.indigo, VS, { blendBase: 0.38 });
  const cIndHi = makeScaledPaint('feather', pal.c.indigoHi, VS, { blendBase: 0.36 });
  const cFrost = makeScaledPaint('glaze', pal.c.frost, VS, { blendBase: 0.24 });
  const cSnow = makeScaledPaint('fur', pal.c.snow, VS, { blendBase: 0.32 });
  const cSilv = makeScaledPaint('metal', pal.c.silver, VS, { blendBase: 0.22 });

  const cx = 32;
  const cz = 24;

  // Crescent owl-wing serrated plumage mantle (y=5..54)
  for (let y = 5; y <= 54; y += 1) {
    const f = (54 - y) / 49;
    const rx = 18.0 + Math.pow(f, 0.7) * 10.5;
    const rz = 13.0 + f * 6.0;
    for (let z = 3; z <= 42; z += 1) {
      for (let x = 3; x <= 60; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if (dz > 5 && y < 45) continue;
        // Serrated 5-feather jagged ice-plume hem
        const tooth = Math.abs(((dx + 60) % 10) - 5) * 1.4;
        if (y < 5 + tooth) continue;
        const out = (dx / rx) ** 2 + (dz / rz) ** 2;
        const inn = (dx / (rx - 2.6)) ** 2 + (dz / (rz - 2.6)) ** 2;
        if (out > 1.0 || inn < 1.0) continue;

        const isMoonClasp = dz > 9 && y >= 46 && y <= 51 && Math.hypot(dx, y - 48.5) <= 3.2;
        const isTipFrost = y <= 9 + tooth;
        const isSnowMantle = y >= 43 && y <= 50 && dz <= 6;
        const chevron = (Math.floor(Math.abs(dx) / 3) + Math.floor(y / 4)) % 3 === 0;

        if (isMoonClasp) {
          g.set(x, y, z, cSilv(x, y, z), 3);
        } else if (isTipFrost) {
          g.set(x, y, z, cFrost(x, y, z), 2);
        } else if (isSnowMantle) {
          g.set(x, y, z, cSnow(x, y, z), 4);
        } else {
          g.set(x, y, z, chevron ? cIndHi(x, y, z) : cInd(x, y, z), 1);
        }
      }
    }
  }

  // Twin jagged rime-crystal shoulder spikes rising cleanly from shoulder mantle (y=48..62)
  for (const sgn of [-1, 1]) {
    for (let k = 0; k <= 12; k += 1) {
      const t = k / 12;
      const sx = cx + sgn * (15.5 + t * 8.5);
      const sy = 50 + t * 11.5;
      const sz = cz - 2 - t * 3.0;
      const rad = 3.2 * (1 - t * 0.72);
      for (let dy = -2; dy <= 2; dy += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          for (let dz = -3; dz <= 3; dz += 1) {
            if (Math.hypot(dx, dy, dz) > rad) continue;
            const px = Math.round(sx + dx);
            const py = Math.round(sy + dy);
            const pz = Math.round(sz + dz);
            if (px >= 2 && px < 62 && py >= 2 && py < 64 && pz >= 2 && pz < 44) {
              g.set(px, py, pz, t > 0.35 ? cFrost(px, py, pz) : cSilv(px, py, pz), t > 0.35 ? 2 : 3);
            }
          }
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(RIME_ID, g, {
    lodLevel: o.lod === 1 ? 1 : 0,
    id: RIME_ID,
    entryId: RIME_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT13',
    hasSplitSkirt: false,
    materialId: 'feather',
    clothParts: RIME_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });

  return {
    ...handle,
    grid: g,
    clothParts: RIME_CLOTH,
    materialKeys: RIME_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
