/**
 * @file src/content/packs/wardrobe/wave9c_v2/c2_ward_cloak_morningstar_heraldic_halfcape.js
 * Wave-27A Hero V3 Cloak (L4, clothPanel): Morningstar Heraldic Half-Cape.
 * Asymmetric left-shoulder velvet mantle, brass suncrest medallion brooch,
 * braided gold collarbone cord, diagonal quartered navy stripe, and scalloped hem.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const ITEM_ID = 'c2_ward_cloak_morningstar_heraldic_halfcape';
const UNIT_M = 0.01;
const LAYER_NUM = 4;
const CLEAR_M = 0.034;
const MAT_PALETTE = Object.freeze(['silk', 'fabric', 'brass']);
const KEEP_REGIONS = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ITEM_ID,
  entryId: ITEM_ID,
  label: 'Morningstar Heraldic Half-Cape',
  labelZh: '晨星纹章半肩披风',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: LAYER_NUM,
  layerToken: 'L4',
  shellOffsetMeters: CLEAR_M,
  clearanceM: CLEAR_M,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: UNIT_M,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP_REGIONS,
  declaredOpenings: Object.freeze(['neck_window', 'right_arm_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothPanel: Object.freeze({ pinnedEdge: 'top', minClearanceM: 0.025 }),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function blendRGB(c1, c2, alpha) {
  const r = Math.round(((c1 >> 16) & 255) * (1 - alpha) + ((c2 >> 16) & 255) * alpha);
  const g = Math.round(((c1 >> 8) & 255) * (1 - alpha) + ((c2 >> 8) & 255) * alpha);
  const b = Math.round((c1 & 255) * (1 - alpha) + (c2 & 255) * alpha);
  return ((r & 255) << 16) | ((g & 255) << 8) | (b & 255);
}

function resolveHeraldicPalette(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const crimson = normalizeHexNumber(d.primary, 0x7d1f2e);
  const navy = normalizeHexNumber(d.secondary, 0x1d2c4a);
  const gold = normalizeHexNumber(d.metal, 0xe4b64c);
  const ivory = normalizeHexNumber(d.accent, 0xded6c4);
  return {
    primary: hexNumberToString(crimson),
    secondary: hexNumberToString(navy),
    accent: hexNumberToString(ivory),
    metal: hexNumberToString(gold),
    swatches: {
      crimson,
      crimsonHi: blendRGB(crimson, 0xb03a4b, 0.42),
      crimsonDk: scaleLinearHex(crimson, 0.62),
      crimsonDeep: scaleLinearHex(crimson, 0.46),
      navy,
      navyDk: scaleLinearHex(navy, 0.68),
      navyHi: blendRGB(navy, 0x354d7a, 0.4),
      gold,
      goldHi: blendRGB(gold, 0xfae199, 0.48),
      goldDk: scaleLinearHex(gold, 0.68),
      ivory,
      ivoryDk: scaleLinearHex(ivory, 0.8),
    },
  };
}

function createVoxelLedger() {
  const map = new Map();
  const stamp = (x, y, z, color, material, bone, region, isCloth) => {
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    const rec = {
      x: xi,
      y: yi,
      z: zi,
      color: color & 0xffffff,
      material,
      bone,
      region,
    };
    if (isCloth) rec.cloth = true;
    map.set(`${xi},${yi},${zi}`, rec);
  };
  return { map, stamp };
}

function isSuncrestRay(dx, dy) {
  const dist = Math.hypot(dx, dy);
  if (dist <= 2.3) return 'core';
  if (dist <= 5.8) {
    const ang = Math.atan2(dy, dx);
    const spoke = Math.abs(Math.cos(ang * 4.0));
    if (spoke > 0.82 && dist <= 5.6) return 'ray';
  }
  return null;
}

function layMorningstarMantle(ledger, pal) {
  const s = pal.swatches;

  // 1. Rear-only regal collar (y=142..145) cleanly behind neck/head
  for (let y = 142; y <= 145; y += 1) {
    const rx = 11.2 + (y - 142) * 0.2;
    const rz = 8.2 + (y - 142) * 0.14;
    for (let deg = 212; deg <= 328; deg += 3) {
      const a = (deg * Math.PI) / 180;
      const x = -0.5 + Math.cos(a) * rx;
      const z = -6.2 + Math.sin(a) * rz;
      if (z > -11) continue;
      const trim = y === 145;
      ledger.stamp(x, y, z, trim ? s.gold : s.crimson, trim ? 'brass' : 'silk', 'chest', 'BACK', false);
    }
  }

  // 2. Left-shoulder sculpted mantle accent pulled rearward (z<=-12) to clear upperArm.L overhead swing
  for (let y = 141; y <= 144; y += 1) {
    const xSpan = y >= 143 ? [-16, -11] : [-17, -12];
    for (let x = xSpan[0]; x <= xSpan[1]; x += 1) {
      for (let z = -15; z <= -12; z += 1) {
        const rim = y === 141 || x === xSpan[0] || z === -15;
        const col = rim ? s.gold : (x % 2 === 0 ? s.crimsonHi : s.crimson);
        ledger.stamp(x, y, z, col, rim ? 'brass' : 'silk', 'chest', 'BACK', false);
      }
    }
  }
  // Rear-left braided gold shoulder trim tucked clear of left arm sweep and twisted beard
  for (let z = -14; z <= -2; z += 1) {
    const yL = z <= -6 ? 145 : 146;
    ledger.stamp(-10, yL, z, z % 2 === 0 ? s.gold : s.goldDk, 'brass', 'chest', 'BACK', false);
    if (z === -6) ledger.stamp(-10, 146, -6, s.goldHi, 'brass', 'chest', 'BACK', false);
    if (z <= -6) ledger.stamp(-9, yL, z, s.goldDk, 'brass', 'chest', 'BACK', false);
  }

  // 3. Chest rear yoke bridge from collar base down to cloth panel top (y=135..143)
  for (let y = 135; y <= 143; y += 1) {
    const t = (143 - y) / 8;
    const xR = 11 + Math.round(t * 2);
    const zOuter = -14 - Math.round(t * 2.0);
    const zMin = Math.min(zOuter, -16);
    for (let x = -17; x <= xR; x += 1) {
      for (let z = zMin; z <= zOuter; z += 1) {
        const zz = Math.min(z, -14);
        const trim = y === 143 || x === xR;
        ledger.stamp(
          x,
          y,
          zz,
          trim ? s.goldDk : (x < -11 ? s.navy : s.crimson),
          trim ? 'brass' : 'silk',
          'chest',
          'BACK',
          false
        );
      }
    }
  }

  // 4. Continuous 6-connected right inner-collarbone braided gold cord clearing all 10 poses
  const rightCord = [
    [8, 145, -14], [7, 145, -14],
    [7, 144, -14], [7, 144, -13], [7, 144, -12], [7, 144, -11], [7, 144, -10],
    [7, 144, -9], [7, 144, -8], [7, 144, -7], [7, 144, -6], [7, 144, -5], [7, 144, -4], [7, 144, -3],
    [7, 145, -3], [7, 146, -3], [7, 147, -3], [7, 147, -2], [7, 147, -1], [7, 147, 0], [7, 147, 1],
    [6, 147, 1], [6, 147, 2], [6, 146, 2], [6, 145, 2], [6, 145, 3], [5, 145, 3], [4, 145, 3],
    [4, 145, 4], [4, 144, 4], [3, 145, 4], [3, 144, 4], [3, 144, 5], [3, 143, 5],
    [2, 144, 5], [2, 143, 5], [2, 143, 6], [2, 142, 6], [1, 142, 6], [0, 142, 6],
    [2, 142, 7], [2, 141, 7], [2, 140, 7], [3, 140, 7], [3, 140, 8], [3, 139, 8],
    [3, 139, 9], [3, 138, 9], [3, 138, 10], [3, 138, 11], [3, 137, 9], [3, 137, 10],
  ];
  for (let i = 0; i < rightCord.length; i += 1) {
    const [bx, by, bz] = rightCord[i];
    ledger.stamp(bx, by, bz, i % 2 === 0 ? s.goldHi : s.goldDk, 'brass', 'chest', bz > 0 ? 'CHEST' : 'BACK', false);
  }
  // Right front braided gold cord descending cleanly to sternum clasp (y=128..137, x=3..4)
  for (let y = 128; y <= 137; y += 1) {
    if (y >= 129) ledger.stamp(3, y, 11, s.goldDk, 'brass', 'chest', 'CHEST', false);
    ledger.stamp(3, y, 12, y % 2 === 0 ? s.goldHi : s.gold, 'brass', 'chest', 'CHEST', false);
    if (y >= 133 && y <= 136) {
      ledger.stamp(4, y, 11, s.goldDk, 'brass', 'chest', 'CHEST', false);
      ledger.stamp(4, y, 12, y === 135 ? s.goldHi : s.gold, 'brass', 'chest', 'CHEST', false);
    }
  }

  // Braided gold diagonal cord sweeping below beard across mid-sternum (y=128..130, z=12..13)
  for (let x = -9; x <= 4; x += 1) {
    const braid = (x & 1) === 0 ? s.goldHi : s.goldDk;
    ledger.stamp(x, 129, 13, braid, 'brass', 'chest', 'CHEST', false);
    ledger.stamp(x, 130, 13, s.gold, 'brass', 'chest', 'CHEST', false);
    if (x <= -4 || x >= 3) {
      ledger.stamp(x, 129, 12, s.goldDk, 'brass', 'chest', 'CHEST', false);
    }
    if (x >= -7 && x <= 2 && x % 3 === 0) {
      ledger.stamp(x, 128, 13, s.ivoryDk, 'fabric', 'chest', 'CHEST', false);
    }
  }
  // Connect sternum cord cleanly up into left-chest suncrest medallion (x=-9..-8, y=129..136)
  for (let y = 129; y <= 136; y += 1) {
    const zC = y >= 134 ? 11 : 12;
    ledger.stamp(-9, y, zC, y % 2 === 0 ? s.goldHi : s.goldDk, 'brass', 'chest', 'CHEST', false);
    ledger.stamp(-8, y, zC, s.gold, 'brass', 'chest', 'CHEST', false);
  }

  // 5. Brass suncrest medallion brooch flush on left chest (x=-11..-7, y=135..139, z=10..11)
  for (let dy = -2; dy <= 2; dy += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const d2 = dx * dx + dy * dy;
      if (d2 > 5) continue;
      const mx = -9 + dx;
      const my = 137 + dy;
      const col = d2 <= 1 ? s.crimsonHi : d2 <= 3 ? s.goldHi : s.goldDk;
      const mat = d2 <= 1 ? 'silk' : 'brass';
      ledger.stamp(mx, my, 10, col, mat, 'chest', 'CHEST', false);
      if (d2 <= 2) ledger.stamp(mx, my, 11, s.goldHi, 'brass', 'chest', 'CHEST', false);
    }
  }
  // Upper-left braided gold lapel accent climbing from medallion to clavicle pin (y=139..144)
  for (let y = 139; y <= 144; y += 1) {
    const zL = y >= 142 ? 9 : 10;
    ledger.stamp(-9, y, zL, y % 2 === 0 ? s.goldHi : s.goldDk, 'brass', 'chest', 'CHEST', false);
    ledger.stamp(-8, y, zL, s.gold, 'brass', 'chest', 'CHEST', false);
  }
}

function layAsymmetricBackDrape(ledger, pal) {
  const s = pal.swatches;
  // Vertical-hang anti-pendulum asymmetric heraldic half-cape (y=70..135)
  // Upper shoulder span keeps full heraldic silhouette while lower hem tapers inward behind thigh.L
  for (let y = 70; y <= 135; y += 1) {
    const f = (135 - y) / 65;
    const xLeft = Math.round(-21 + Math.min(1, f * 1.35) * 6.5);
    const xRight = Math.round(16 - f * 24.0);
    if (xRight <= xLeft + 2) continue;

    for (let x = xLeft; x <= xRight; x += 1) {
      const span = Math.max(1, xRight - xLeft);
      const u = (x - xLeft) / span;
      const zFold = Math.round(Math.sin(u * Math.PI * 2.5 + f * 1.2) * 0.6);
      // Hang near-vertically (z=-17..-19) so gravity/wind never pendulum-swings into thigh.L,
      // and sit cleanly clear of halfling/gnome chest proximity at low hem so bone-local fit engages
      const zBase = y <= 88 ? -19 : -17;
      const zBack = Math.min(-16, zBase + zFold);

      const scallop = 70 + Math.round(Math.abs(Math.sin(u * Math.PI * 4.0)) * 4.0);
      if (y < scallop) continue;

      const isDiagBorder = x >= xRight - 1;
      const isLeftBorder = x <= xLeft + 1;
      const isHemGold = y <= scallop + 1;
      const isIvoryLine = y === scallop + 2 || x === xRight - 2;
      const isQuarterStripe = x >= -15 && x <= -10;
      const sunHit = isSuncrestRay(x + 6, y - 116);

      let col = s.crimson;
      let mat = 'silk';
      if (sunHit === 'core') {
        col = s.goldHi;
        mat = 'brass';
      } else if (sunHit === 'ray') {
        col = s.gold;
        mat = 'brass';
      } else if (isDiagBorder || isLeftBorder || isHemGold) {
        col = (x + y) % 3 === 0 ? s.goldHi : s.gold;
        mat = 'brass';
      } else if (isIvoryLine) {
        col = s.ivory;
        mat = 'fabric';
      } else if (isQuarterStripe) {
        col = y % 5 === 0 ? s.navyHi : s.navy;
      } else {
        col = ((x + y) & 3) === 0 ? s.crimsonDk : ((x - y) & 7) === 0 ? s.crimsonHi : s.crimson;
      }

      ledger.stamp(x, y, zBack, col, mat, 'chest', 'BACK', true);
      if (zBack <= -16 && y > scallop) {
        ledger.stamp(x, y, zBack + 1, isQuarterStripe ? s.navyDk : s.crimsonDeep, 'fabric', 'chest', 'BACK', true);
      }
    }
  }
}

function finalizeWearable(ledger) {
  const groups = new Map();
  for (const vx of ledger.map.values()) {
    if (!groups.has(vx.bone)) groups.set(vx.bone, []);
    groups.get(vx.bone).push(vx);
  }
  const wearableParts = [...groups.entries()].map(([bone, voxels]) => ({ bone, voxels }));
  return {
    id: ITEM_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: UNIT_M,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: LAYER_NUM,
    occludesBodyRegions: [],
    wearableParts,
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
  };
}

function bakeDisplayGrid(wearable, lodLevel) {
  const grid = new VoxelCraftGrid(76, 168, 46, {
    voxelSizeMeters: UNIT_M,
    materialKeys: MAT_PALETTE,
  });
  const lut = new Map(MAT_PALETTE.map((k, idx) => [k, idx + 1]));
  const stepSkip = lodLevel >= 1;
  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) {
      if (stepSkip && ((v.x ^ v.y ^ v.z) & 1) !== 0) continue;
      const gx = v.x + 38;
      const gy = v.y;
      const gz = v.z + 26;
      if (gx >= 0 && gx < 76 && gy >= 0 && gy < 168 && gz >= 0 && gz < 46) {
        grid.set(gx, gy, gz, v.color, lut.get(v.material) || 1);
      }
    }
  }
  return grid;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const lod = opts.lodLevel >= 1 || opts.lod >= 1 ? 1 : 0;
  const pal = resolveHeraldicPalette(opts);
  const ledger = createVoxelLedger();

  layMorningstarMantle(ledger, pal);
  layAsymmetricBackDrape(ledger, pal);

  const wearable = finalizeWearable(ledger);
  if (opts.mode === 'wearable') {
    return wearable;
  }

  const grid = bakeDisplayGrid(wearable, lod);
  const handle = buildCraftAssetHandle(ITEM_ID, grid, {
    lodLevel: lod,
    id: ITEM_ID,
    entryId: ITEM_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: LAYER_NUM,
    shellOffsetMeters: CLEAR_M,
    clearanceM: CLEAR_M,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_PALETTE,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
