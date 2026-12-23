/**
 * @file src/content/packs/wardrobe/wave15a_v2/c3_ms_garment_griffin_coronet_circlet.js
 * Wave-27C Hero Wearable v3 (Headwear, L2): Griffin Coronet Circlet.
 * Morningstar royal brass griffin-wing filigree diadem over a hollow velvet-lined coronet cap,
 * clearing HeroBody head envelope with zero penetration and a sculpted ruby glaze sunburst crest.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const CROWN_ID = 'c3_ms_garment_griffin_coronet_circlet';
const VS = 0.01;
const CLEAR_M = 0.028;
const CROWN_MATS = Object.freeze(['brass', 'silk', 'glaze', 'metal']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: CROWN_ID,
  entryId: CROWN_ID,
  label: 'Griffin Coronet Circlet',
  labelZh: '狮鹫金冠头环',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlot: 'hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: CLEAR_M,
  clearanceM: CLEAR_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'brass',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['head_socket']),
  hairCoexistence: Object.freeze({ supportedVariants: Object.freeze(['hair.under_hat']) }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'trim']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/kingdom_morningstar/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function coronetSwatches(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const gold = normalizeHexNumber(d.metal, 0xe0b23c);
  const velvet = normalizeHexNumber(d.primary, 0x7c1c26);
  const ruby = normalizeHexNumber(d.accent, 0xc82434);
  const silver = normalizeHexNumber(d.secondary, 0xd8dce4);
  return {
    primary: hexNumberToString(velvet),
    secondary: hexNumberToString(silver),
    accent: hexNumberToString(ruby),
    metal: hexNumberToString(gold),
    trim: hexNumberToString(0x4c241e),
    h: {
      gold,
      goldDk: scaleLinearHex(gold, 0.72),
      velvet,
      velvetDk: scaleLinearHex(velvet, 0.68),
      ruby,
      rubyHi: scaleLinearHex(ruby, 1.28),
      silver,
    },
  };
}

function forgeCoronetVoxels(pal) {
  const cells = new Map();
  const cGold = makeScaledPaint('metal', pal.h.gold, VS, { blendBase: 0.22 });
  const cGoldDk = makeScaledPaint('metal', pal.h.goldDk, VS, { blendBase: 0.28 });
  const cVel = makeScaledPaint('silk', pal.h.velvet, VS, { blendBase: 0.44 });
  const cVelD = makeScaledPaint('silk', pal.h.velvetDk, VS, { blendBase: 0.48 });
  const cRuby = makeScaledPaint('glaze', pal.h.ruby, VS, { blendBase: 0.24 });
  const cRubyH = makeScaledPaint('glaze', pal.h.rubyHi, VS, { blendBase: 0.18 });
  const cSilv = makeScaledPaint('metal', pal.h.silver, VS, { blendBase: 0.22 });

  const cx = -0.5;
  const cz = -1.0;

  const mark = (x, y, z, color, material) => {
    const rx = Math.round(x);
    const ry = Math.round(y);
    const rz = Math.round(z);
    cells.set(`${rx},${ry},${rz}`, {
      x: rx,
      y: ry,
      z: rz,
      color: color & 0xffffff,
      material,
      bone: 'head',
      region: 'HEAD',
    });
  };

  // Hollow crimson-velvet royal cap dome (y=175..189)
  for (let y = 175; y <= 189; y += 1) {
    const f = (y - 175) / 14;
    const taper = f > 0.65 ? Math.sqrt(Math.max(0.08, 1 - ((f - 0.65) / 0.35) ** 2)) : 1.0;
    const rx = 13.0 * taper;
    const rz = 15.0 * taper;
    const roof = y >= 184;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qO = (dx / rx) ** 2 + (dz / rz) ** 2;
        if (qO > 1.0) continue;
        if (!roof && (dx / Math.max(1.5, rx - 1.6)) ** 2 + (dz / Math.max(1.5, rz - 1.6)) ** 2 < 1.0) continue;
        const isArchRib = Math.abs(dx) <= 1.0 || Math.abs(dz) <= 1.0;
        const col = isArchRib && y >= 180 ? cGold(x, y, z) : (y <= 177 ? cVelD(x, y, z) : cVel(x, y, z));
        mark(x, y, z, col, isArchRib && y >= 180 ? 'brass' : 'silk');
      }
    }
  }

  // Royal finial orb atop the cap dome
  for (let y = 190; y <= 192; y += 1) {
    for (let x = -1; x <= 0; x += 1) {
      for (let z = -2; z <= -1; z += 1) {
        mark(x, y, z, y === 192 ? cRubyH(x, y, z) : cGold(x, y, z), y === 192 ? 'glaze' : 'brass');
      }
    }
  }

  // Golden griffin-wing coronet band & soaring serrated front spires (y=173..195)
  const steps = Math.ceil((2 * Math.PI * 15) / 0.35);
  for (let i = 0; i < steps; i += 1) {
    const a = (i / steps) * Math.PI * 2;
    const sa = Math.sin(a);
    const ca = Math.cos(a);
    const frontPeak = Math.max(0, sa) ** 3 * 12.0;
    const wingPeaks = Math.abs(ca) ** 2 * 6.5;
    const crownTop = 179 + frontPeak + wingPeaks + Math.cos(a * 8) * 1.4;
    for (let y = 173; y <= Math.round(crownTop); y += 1) {
      const flare = (y - 173) * 0.14;
      for (let w = 0; w < 2; w += 1) {
        const px = Math.round(cx + ca * (13.2 + flare - w * 0.75));
        const pz = Math.round(cz + sa * (15.2 + flare - w * 0.75));
        const isRuby = sa > 0.84 && y >= 179 && y <= 185 && Math.abs(px - cx) <= 2.2;
        const isSilverWing = Math.abs(ca) > 0.72 && y >= 179 && y <= 184;
        const isGroove = y === 175;
        const col = isRuby
          ? (y === 182 ? cRubyH(px, y, pz) : cRuby(px, y, pz))
          : isSilverWing
            ? cSilv(px, y, pz)
            : isGroove
              ? cGoldDk(px, y, pz)
              : cGold(px, y, pz);
        mark(px, y, pz, col, isRuby ? 'glaze' : isSilverWing ? 'metal' : 'brass');
      }
    }
  }

  return [...cells.values()];
}

function toCoronetGrid(voxels, lodLevel) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const q = lodLevel >= 1 ? 2 : 1;
  const vg = new VoxelCraftGrid(
    Math.max(4, Math.ceil((maxX - minX + 1) / q) + 4),
    Math.max(4, Math.ceil((maxY - minY + 1) / q) + 4),
    Math.max(4, Math.ceil((maxZ - minZ + 1) / q) + 4),
    { voxelSizeMeters: VS * q, materialKeys: CROWN_MATS },
  );
  for (const v of voxels) {
    vg.set(
      Math.floor((v.x - minX) / q) + 2,
      Math.floor((v.y - minY) / q) + 2,
      Math.floor((v.z - minZ) / q) + 2,
      v.color,
      Math.max(1, CROWN_MATS.indexOf(v.material) + 1),
    );
  }
  return vg;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lodLevel = o.lodLevel ?? o.lod ?? 0;
  const pal = coronetSwatches(o);
  const voxels = forgeCoronetVoxels(pal);
  const wearable = {
    id: CROWN_ID,
    name: CROWN_ID,
    voxelSizeMeters: VS,
    hostSlot: 'headwear_hat',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hat',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels }],
  };

  if (o.mode === 'wearable') {
    return wearable;
  }

  const vg = toCoronetGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(CROWN_ID, vg, {
    lodLevel,
    id: CROWN_ID,
    entryId: CROWN_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    shellOffsetMeters: CLEAR_M,
    clearanceM: CLEAR_M,
    optTier: 'G-OPT1',
    hasSplitSkirt: false,
    materialId: 'brass',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });

  return {
    ...handle,
    wearable,
    grid: vg,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: CROWN_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
