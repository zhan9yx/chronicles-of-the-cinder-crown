/**
 * @file src/content/packs/wardrobe/wave15a_v2/c6_rc_cloak_ironclasp_travel.js
 * Wave-27D Hero Wearable v3 Cloak Backpiece (L4): Ironclasp Travel Cloak.
 * Forest-moss asymmetric road cloak with structured quilted yoke, twin-ring forged iron
 * collarbone clasp, corner repair patch, sand-silk lining, and wind-swept rear drape.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const TRV_ID = 'c6_rc_cloak_ironclasp_travel';
const STEP_M = 0.01;
const CLEAR_M = 0.044;
const TRV_MATS = Object.freeze(['fabric', 'silk', 'iron', 'forged_metal']);
const MAT_LUT = Object.freeze({ fabric: 1, silk: 2, iron: 3, forged_metal: 4 });

const TRV_CLOTH = Object.freeze([Object.freeze({
  id: 'ironclasp_travel_panel',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['spine', 'chest']),
  anchorOffset: Object.freeze([0, 0.0, -0.145]),
  widthM: 0.54,
  heightM: 1.02,
  pinnedEdge: 'top',
  gridSize: Object.freeze([8, 10]),
  thicknessM: 0.02,
  minClearanceM: 0.025,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso', 'pelvis']),
  stiffness: 0.68,
  damping: 0.26,
  windDrag: 0.38,
  materialId: 'fabric',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: TRV_ID,
  entryId: TRV_ID,
  label: 'Ironclasp Travel Cloak',
  labelZh: '铁扣旅人披风',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: CLEAR_M,
  clearanceM: CLEAR_M,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: STEP_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_open', 'front_open', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: TRV_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function makeTravelTones(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const moss = normalizeHexNumber(dp.primary, 0x355238);
  const buff = normalizeHexNumber(dp.secondary, 0x8a795f);
  const iron = normalizeHexNumber(dp.metal, 0x6f7782);
  const patch = normalizeHexNumber(dp.accent, 0x5c3e26);
  return {
    primary: hexNumberToString(moss),
    secondary: hexNumberToString(buff),
    accent: hexNumberToString(patch),
    metal: hexNumberToString(iron),
    t: {
      moss,
      mossDark: scaleLinearHex(moss, 0.66),
      mossDeep: scaleLinearHex(moss, 0.45),
      mossLight: scaleLinearHex(moss, 1.24),
      buff,
      buffDark: scaleLinearHex(buff, 0.72),
      buffLight: scaleLinearHex(buff, 1.20),
      iron,
      ironDark: scaleLinearHex(iron, 0.54),
      ironBright: scaleLinearHex(iron, 1.32),
      patch,
      patchDark: scaleLinearHex(patch, 0.68),
      yokeCol: scaleLinearHex(patch, 0.90),
      yokeShade: scaleLinearHex(patch, 0.62),
    },
  };
}

function quantizeTone(u, v, w, lo, mid, hi) {
  const hash = (Math.floor(u / 3) * 11 + Math.floor(v / 4) * 5 + Math.floor(w / 2) * 3) % 9;
  if (hash < 2) return lo;
  if (hash === 4 || hash === 7) return hi;
  return mid;
}

function sculptTravelCloak(pal) {
  const t = pal.t;
  const cells = new Map();
  const stamp = (x, y, z, color, material, region, cloth) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    if (iy < 128 && iz > -6) return;
    if (cloth && iz > -14) return;
    const obj = { x: ix, y: iy, z: iz, color, material, bone: 'chest', region: region === 'FRONT' ? 'CHEST' : region };
    if (cloth) obj.cloth = true;
    cells.set(`${ix},${iy},${iz}`, obj);
  };

  // A. Long asymmetric wind-swept moss road drape (y=44..148, z <= -14)
  for (let y = 44; y <= 148; y += 1) {
    const frac = (148 - y) / 104;
    const driftX = -Math.pow(frac, 1.35) * 6.5;
    const span = 13.5 + frac * 11.5;
    const diagHem = y < 44 + (span * 0.16);
    const count = Math.ceil(span * 2.1);

    for (let k = 0; k <= count; k += 1) {
      const s = (k / count) * 2 - 1;
      const x = Math.round(-0.5 + driftX + s * span);
      // Diagonal wind-swept bottom cut rising gently on the right side
      const edgeY = 44 + Math.max(0, Math.round((s + 0.3) * 9));
      if (y < edgeY) continue;

      const wave = Math.sin(s * Math.PI * 3.5 + frac * 2.2) * (1.4 * frac);
      const curve = (s * s) * 2.6;
      const zOut = Math.min(-15, Math.round(-15.5 - frac * 9.5 + wave + curve));
      const zIn = Math.min(-14, zOut + 1);

      const isLowerPatch = y >= 58 && y <= 73 && s > 0.25 && s < 0.72;
      const isHemTrim = y <= edgeY + 3 || (diagHem && Math.abs(s) > 0.88);
      const isSideBorder = Math.abs(s) > 0.91;
      const isSeamRib = !isHemTrim && (Math.abs(s + 0.35) < 0.04 || Math.abs(s - 0.35) < 0.04);

      if (isLowerPatch) {
        const stitch = (y === 58 || y === 73 || Math.abs(s - 0.25) < 0.04 || Math.abs(s - 0.72) < 0.04);
        const pCol = stitch ? t.ironDark : quantizeTone(x, y, zOut, t.patchDark, t.patch, t.buffDark);
        stamp(x, y, zOut, pCol, stitch ? 'iron' : 'silk', 'BACK', true);
        stamp(x, y, zIn, t.buffDark, 'silk', 'BACK', true);
      } else if (isHemTrim || isSideBorder) {
        stamp(x, y, zOut, quantizeTone(x, y, zOut, t.mossDeep, t.mossDark, t.yokeShade), 'fabric', 'BACK', true);
        stamp(x, y, zIn, t.buff, 'silk', 'BACK', true);
      } else if (isSeamRib) {
        stamp(x, y, zOut, t.mossLight, 'fabric', 'BACK', true);
        stamp(x, y, zIn, t.buffDark, 'silk', 'BACK', true);
      } else {
        const shaded = wave > 0.35 ? t.mossDeep : quantizeTone(x, y, zOut, t.mossDark, t.moss, t.mossLight);
        stamp(x, y, zOut, shaded, 'fabric', 'BACK', true);
        stamp(x, y, zIn, quantizeTone(x, y, zIn, t.buffDark, t.buff, t.buffLight), 'silk', 'BACK', true);
      }
    }
  }

  // B. High structured shoulder cowl / yoke arching around neck (y=141..153)
  for (let y = 141; y <= 153; y += 1) {
    const f = (153 - y) / 12;
    const rx = 10.5 + f * 6.5;
    const rzBack = 9.0 + f * 7.5;
    const rzFront = 7.5 + f * 5.0;
    const ring = 96;
    for (let i = 0; i < ring; i += 1) {
      const ang = (i / ring) * Math.PI * 2;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      // Narrow throat opening in front
      if (sa > 0.80 && Math.abs(ca) < 0.36) continue;
      const rz = sa < 0 ? rzBack : rzFront;
      for (let thick = 0; thick < 2; thick += 1) {
        const px = Math.round(-0.5 + ca * (rx - thick * 0.9));
        const pz = Math.round(-2.5 + sa * (rz - thick * 0.9));
        if (y >= 144 && y <= 158 && px >= -7 && px <= 6 && pz >= -8 && pz <= 3) continue;
        if (y <= 145 && px >= -18 && px <= 17 && pz >= -12 && pz <= 10) continue;
        const isQuilt = ((Math.abs(px) + Math.abs(y - 147)) % 4 === 0);
        const isTrim = y === 153 || y === 141;
        const mat = isTrim ? 'forged_metal' : (thick === 1 ? 'silk' : 'fabric');
        const col = isTrim
          ? t.ironDark
          : thick === 1
            ? t.buffDark
            : isQuilt
              ? t.yokeShade
              : quantizeTone(px, y, pz, t.yokeShade, t.yokeCol, t.patch);
        stamp(px, y, pz, col, mat, sa < 0 ? 'BACK' : 'FRONT', false);
      }
    }
  }

  // C. Front collar-bone extension reaching down to clasp (y=135..143, z=11..12)
  for (let x = -11; x <= 10; x += 1) {
    const ax = Math.abs(x + 0.5);
    if (ax < 4.5 && ax > 0) continue;
    for (let y = 136; y <= 146; y += 1) {
      const zVal = y >= 145 ? 10 : (ax > 7.5 ? 11 : 12);
      const col = quantizeTone(x, y, zVal, t.yokeShade, t.yokeCol, t.patch);
      stamp(x, y, zVal, col, 'fabric', 'FRONT', false);
      if (ax >= 6.5 && ax <= 9.5 && y >= 143) {
        stamp(x, y, zVal - 1, t.yokeShade, 'fabric', 'FRONT', false);
      }
    }
  }
  for (const side of [-1, 1]) {
    for (let dx = 5; dx <= 8; dx += 1) {
      const px = Math.round(-0.5 + side * dx);
      for (let z = 7; z <= 10; z += 1) {
        stamp(px, 146, z, t.yokeCol, 'fabric', 'FRONT', false);
        stamp(px, 147, z, t.yokeShade, 'fabric', 'FRONT', false);
      }
    }
  }

  // D. Signature twin-ring forged iron clasp & cross-chain (y=137..142, z=12..13)
  for (let x = -7; x <= 6; x += 1) {
    const ax = Math.abs(x + 0.5);
    for (let y = 137; y <= 142; y += 1) {
      const isLeftRing = Math.hypot((x + 0.5) + 4.5, y - 139.5) <= 2.3 && Math.hypot((x + 0.5) + 4.5, y - 139.5) >= 1.0;
      const isRightRing = Math.hypot((x + 0.5) - 4.5, y - 139.5) <= 2.3 && Math.hypot((x + 0.5) - 4.5, y - 139.5) >= 1.0;
      const isChain = ax <= 3.0 && (y === 139 || y === 140);
      if (isLeftRing || isRightRing) {
        const bright = y >= 140 ? t.ironBright : t.iron;
        stamp(x, y, 12, t.ironDark, 'forged_metal', 'FRONT', false);
        stamp(x, y, 13, bright, 'iron', 'FRONT', false);
      } else if (isChain) {
        const link = ((Math.round(x) + y) % 2 === 0) ? t.ironBright : t.ironDark;
        stamp(x, y, 13, link, 'forged_metal', 'FRONT', false);
      }
    }
  }

  // E. Solid shoulder ridge connector ensuring 1 connected component to rear drape
  for (let x = -12; x <= 11; x += 1) {
    for (let z = -16; z <= -10; z += 1) {
      for (let y = 144; y <= 148; y += 1) {
        if (y <= 145 && z > -13) continue;
        stamp(x, y, z, quantizeTone(x, y, z, t.mossDark, t.moss, t.yokeShade), 'fabric', 'BACK', false);
      }
    }
  }

  return Array.from(cells.values());
}

function buildGridFromVoxels(voxels) {
  let loX = Infinity, hiX = -Infinity;
  let loY = Infinity, hiY = -Infinity;
  let loZ = Infinity, hiZ = -Infinity;
  for (const v of voxels) {
    if (v.x < loX) loX = v.x;
    if (v.x > hiX) hiX = v.x;
    if (v.y < loY) loY = v.y;
    if (v.y > hiY) hiY = v.y;
    if (v.z < loZ) loZ = v.z;
    if (v.z > hiZ) hiZ = v.z;
  }
  const margin = 2;
  const g = new VoxelCraftGrid(
    hiX - loX + 1 + margin * 2,
    hiY - loY + 1 + margin * 2,
    hiZ - loZ + 1 + margin * 2,
    { voxelSizeMeters: STEP_M, materialKeys: TRV_MATS },
  );
  for (const v of voxels) {
    g.set(v.x - loX + margin, v.y - loY + margin, v.z - loZ + margin, v.color, MAT_LUT[v.material] || 1);
  }
  return g;
}

export function buildVisual(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = makeTravelTones(cfg);
  const voxels = sculptTravelCloak(pal);

  const wearable = {
    id: TRV_ID,
    name: 'Ironclasp Travel Cloak',
    voxelSizeMeters: STEP_M,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
    wearableParts: [{ bone: 'chest', voxels }],
  };

  if (cfg.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = typeof cfg.lodLevel === 'number' ? cfg.lodLevel : (cfg.lod === 1 ? 1 : 0);
  const g = buildGridFromVoxels(voxels);
  const handle = buildCraftAssetHandle(TRV_ID, g, {
    lodLevel,
    id: TRV_ID,
    entryId: TRV_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: CLEAR_M,
    clearanceM: CLEAR_M,
    optTier: 'G-OPT13',
    hasSplitSkirt: false,
    materialId: 'fabric',
    clothParts: TRV_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats.drawCalls },
    wearable,
    grid: g,
    clothParts: TRV_CLOTH,
    materialKeys: TRV_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
