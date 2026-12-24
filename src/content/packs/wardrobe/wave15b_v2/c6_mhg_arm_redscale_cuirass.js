/**
 * @file src/content/packs/wardrobe/wave15b_v2/c6_mhg_arm_redscale_cuirass.js
 * Wave-27A Hero V3 Upper Outfit (outer_top, L3): Redscale Cuirass.
 * Imbricated crimson wyvern-scale breastplate with raised sternum keel,
 * scalloped pointed waist faulds, swept wing-crest pauldrons with ivory-glazed
 * horn spikes, flank strap harness, and laced scale forearm bracers.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const CUIRASS_KEY = 'c6_mhg_arm_redscale_cuirass';
const CELL_M = 0.01;
const SEMANTIC_MATS = Object.freeze(['scale', 'forged_metal', 'forged_metal', 'brass', 'silk', 'scale']);
const RIG_BONES = Object.freeze([
  'pelvis', 'spine', 'chest',
  'shoulder.L', 'shoulder.R',
  'upperArm.L', 'upperArm.R',
  'forearm.L', 'forearm.R',
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: CUIRASS_KEY,
  entryId: CUIRASS_KEY,
  label: 'Redscale Cuirass',
  labelZh: '赤鳞胸甲',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: 0.032,
  clearanceM: 0.032,
  optTier: 'G-OPT1',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL_M,
  materialId: 'scale',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: RIG_BONES,
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'ABDOMEN', 'CHEST', 'BACK', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'waist']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/weapons_tools/mh_monster_forged_gear/armorSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function makeWyvernPalette(options) {
  const dp = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const crimson = normalizeHexNumber(dp.primary, 0x9b2421);
  const bright = normalizeHexNumber(dp.secondary, 0xd44b32);
  const iron = normalizeHexNumber(dp.metal, 0x3b4049);
  const ivory = normalizeHexNumber(dp.accent, 0xe0d2b4);
  return {
    dye: {
      primary: hexNumberToString(crimson),
      secondary: hexNumberToString(bright),
      accent: hexNumberToString(ivory),
      metal: hexNumberToString(iron),
    },
    scaleDeep: 0x6b1516,
    scaleDark: 0x821c1c,
    scaleMain: crimson,
    scaleLit: 0xb83328,
    scaleFlare: bright,
    ironDark: 0x292d34,
    ironMid: iron,
    ironRim: 0x5d6472,
    brassTrim: 0xc2994a,
    brassBright: 0xe0bd70,
    hornBase: 0xc7b695,
    hornTip: ivory,
    hornEdge: 0xf2e8cf,
    silkLining: 0x3b1316,
    silkHighlight: 0x571d22,
  };
}

function createStore() {
  const map = new Map();
  return {
    add(x, y, z, color, material, bone, region) {
      const ix = Math.round(x);
      const iy = Math.round(y);
      const iz = Math.round(z);
      map.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
    },
    values() {
      return [...map.values()];
    },
  };
}

function pickWyvernScale(x, y, z, p) {
  const row = Math.floor(y / 3);
  const offset = (row & 1) ? 2 : 0;
  const tile = Math.abs(x + offset + z) % 4;
  if (tile === 0) return p.scaleDeep;
  if (y % 3 === 0) return p.scaleFlare;
  if (tile === 2) return p.scaleLit;
  return (row & 1) ? p.scaleMain : p.scaleDark;
}

function assembleCuirassBody(store, p) {
  // Scalloped wyvern-scale pelvis tasset (y=89..98)
  for (let y = 92; y <= 98; y += 1) {
    const f = (y - 89) / 9;
    const rx = 20.8 - f * 1.8;
    const rz = 12.6 - f * 0.6;
    const z0 = -1.0;
    for (let z = -15; z <= 13; z += 1) {
      for (let x = -22; x <= 21; x += 1) {
        const dx = x + 0.5;
        const dz = z - z0;
        const outer = (dx / rx) ** 2 + (dz / rz) ** 2;
        const inner = (dx / (rx - 2.1)) ** 2 + (dz / (rz - 2.0)) ** 2;
        if (outer > 1.0 || inner < 1.0) continue;
        // Pointed scalloped hemline with center step vent
        const scallop = Math.abs(Math.sin((dx + 0.5) * 0.42)) * 3.0;
        if (y < 92 + scallop * 0.6) continue;
        if (y <= 93 && Math.abs(dx) <= 15.5 && Math.abs(dz) >= 5.5) continue;
        if (y <= 94 && dz >= 5 && Math.abs(dx) >= 10.5) continue;
        const isBorder = y <= 90 + scallop || y === 98;
        const isCenterMedallion = dz > 8 && Math.abs(dx) <= 2.2 && y >= 95;
        if (isCenterMedallion) {
          store.add(x, y, z, p.brassBright, 'brass', 'spine', z >= 0 ? 'ABDOMEN' : 'BACK');
        } else if (isBorder) {
          store.add(x, y, z, p.ironRim, 'forged_metal', 'spine', z >= 0 ? 'ABDOMEN' : 'BACK');
        } else {
          store.add(x, y, z, pickWyvernScale(x, y, z, p), 'scale', 'spine', z >= 0 ? 'ABDOMEN' : 'BACK');
        }
      }
    }
  }

  // Spine tapered imbricated girdle with twin iron rib-straps (y=99..115)
  for (let y = 99; y <= 115; y += 1) {
    const f = (y - 99) / 16;
    const rx = 18.4 + f * 1.3;
    const rz = 11.6 + f * 1.3;
    const z0 = -0.8;
    for (let z = -14; z <= 14; z += 1) {
      for (let x = -21; x <= 20; x += 1) {
        const dx = x + 0.5;
        const dz = z - z0;
        const outer = (dx / rx) ** 2 + (dz / rz) ** 2;
        const inner = (dx / (rx - 2.1)) ** 2 + (dz / (rz - 2.0)) ** 2;
        if (outer > 1.0 || inner < 1.0) continue;
        const isFlankStrap = Math.abs(dz) <= 3.6 && (y === 103 || y === 109);
        const isKeelFront = dz > 7.5 && Math.abs(dx) <= 1.6;
        const isIronWaist = y === 99 || y === 100;
        if (isKeelFront) {
          store.add(x, y, z, Math.abs(dx) <= 0.6 ? p.brassTrim : p.ironRim, Math.abs(dx) <= 0.6 ? 'brass' : 'forged_metal', 'spine', 'ABDOMEN');
        } else if (isFlankStrap) {
          store.add(x, y, z, p.ironDark, 'forged_metal', 'spine', 'ABDOMEN');
        } else if (isIronWaist) {
          store.add(x, y, z, p.ironMid, 'forged_metal', 'spine', 'ABDOMEN');
        } else {
          store.add(x, y, z, pickWyvernScale(x, y, z, p), 'scale', 'spine', 'ABDOMEN');
        }
      }
    }
  }

  // Chest sculpted wyvern-keel breastplate with deep V-gorget (y=116..146)
  for (let y = 116; y <= 146; y += 1) {
    const f = (y - 116) / 30;
    const barrel = Math.sin(f * Math.PI * 0.86);
    const rx = y <= 137 ? 22.4 + barrel * 1.0 : 22.2 - (y - 137) * 0.45;
    const rzBase = y <= 137 ? 14.4 + barrel * 1.0 : 14.2 - (y - 137) * 0.35;
    const z0 = -0.6;
    for (let z = -17; z <= 18; z += 1) {
      for (let x = -25; x <= 24; x += 1) {
        const dx = x + 0.5;
        const dz = z - z0;
        // Raised V-keel down front sternum
        const keel = (dz > 6 && y >= 118 && y <= 138) ? Math.max(0, 1.9 - Math.abs(dx) * 0.45) : 0;
        const rz = rzBase + keel;
        // Wide open V-neck collar in front
        if (y >= 139 && dz > 2.5 && Math.abs(dx) < (y - 137) * 0.95) continue;
        if (y >= 143 && Math.hypot(dx / 10.5, (dz + 2.5) / 8.0) < 1.0) continue;
        if (y >= 143 && Math.abs(dx) < 13.0 && dz > -9 && dz < 7) continue;
        // Armhole clearance for raise pose
        if (y >= 116 && y <= 144 && Math.abs(dx) >= 16.5 && Math.abs(dz) <= 9.0) continue;

        const outer = (dx / rx) ** 2 + (dz / rz) ** 2;
        const inner = (dx / (rx - 1.8)) ** 2 + (dz / (rzBase - 1.7)) ** 2;
        if (outer > 1.0 || inner < 1.0) continue;

        const reg = dz < 0 ? 'BACK' : 'CHEST';
        const isLining = y >= 142 && inner < 1.24;
        const isSternumSpine = dz > 9.5 && Math.abs(dx) <= 1.2 && y <= 138;
        const isChevron = dz > 7.0 && Math.abs(Math.abs(dx) - (136 - y) * 0.72) <= 0.95 && y >= 121 && y <= 136;
        const isBackCrest = dz < -10 && Math.abs(dx) <= 1.4 && y >= 118 && y <= 142;
        const isTrim = y === 116 || y === 146;

        if (isLining) {
          store.add(x, y, z, (x + y) % 2 === 0 ? p.silkHighlight : p.silkLining, 'silk', 'chest', reg);
        } else if (isSternumSpine || isBackCrest) {
          store.add(x, y, z, (y % 4 === 0) ? p.brassBright : p.ironRim, (y % 4 === 0) ? 'brass' : 'forged_metal', 'chest', reg);
        } else if (isChevron) {
          store.add(x, y, z, p.brassTrim, 'brass', 'chest', reg);
        } else if (isTrim) {
          store.add(x, y, z, p.ironMid, 'forged_metal', 'chest', reg);
        } else {
          store.add(x, y, z, pickWyvernScale(x, y, z, p), 'scale', 'chest', reg);
        }
      }
    }
  }
}

function assembleWingPauldronsAndBracers(store, p) {
  for (const sgn of [-1, 1]) {
    const left = sgn < 0;
    const shBone = left ? 'shoulder.L' : 'shoulder.R';
    const uaBone = left ? 'upperArm.L' : 'upperArm.R';
    const faBone = left ? 'forearm.L' : 'forearm.R';
    const uaReg = left ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    const faReg = left ? 'FOREARM_L' : 'FOREARM_R';

    // Wing-crest layered shoulder fan blades (shoulder.L / shoulder.R, strictly outside arm/chest)
    for (let blade = 0; blade < 3; blade += 1) {
      const yTop = 145 + blade * 2;
      const xShift = left ? (-22 - blade * 2) : (21 + blade * 2);
      for (let dz = -7; dz <= 4; dz += 1) {
        const wingSweep = Math.max(0, 1 - Math.abs(dz + 1.5) / 6.5);
        const hBlade = Math.round(wingSweep * 3.5);
        for (let dy = 0; dy <= hBlade; dy += 1) {
          const y = yTop + dy - blade * 2;
          const x = xShift + sgn * Math.floor(dy * 0.6);
          if (sgn * x < 21 && y < 145) continue;
          const z = -1 + dz;
          const col = dy === hBlade ? p.ironRim : (blade === 1 ? p.scaleFlare : p.scaleMain);
          const mat = dy === hBlade ? 'forged_metal' : 'scale';
          store.add(x, y, z, col, mat, shBone, uaReg);
          store.add(x - sgn, y, z, p.scaleDark, 'scale', shBone, uaReg);
        }
      }
    }
    // Over-shoulder tie linking chest rim to wing pauldron (y=146..147)
    for (let x = 14; x <= 24; x += 1) {
      for (let z = -5; z <= 0; z += 1) {
        const px = left ? -x - 1 : x;
        const py = x < 18 ? 147 : 146;
        if (Math.abs(z + 2.5) <= 2.4) {
          store.add(px, py, z, p.ironMid, 'forged_metal', shBone, uaReg);
          store.add(px, py + 1, z, p.scaleLit, 'scale', shBone, uaReg);
          if (x >= 20) {
            store.add(px, 145, z, p.ironDark, 'forged_metal', shBone, uaReg);
            store.add(px, 144, z, p.scaleDark, 'scale', shBone, uaReg);
          }
        }
      }
    }
    // Swept ivory-glazed wyvern horn spike rising from each pauldron
    for (let t = 0; t <= 7; t += 1) {
      const hx = (left ? -23 : 22) + sgn * Math.round(t * 0.72);
      const hy = 146 + Math.round(t * 0.85);
      const hz = -2 - Math.round(t * 0.45);
      const col = t >= 6 ? p.hornEdge : (t >= 3 ? p.hornTip : p.hornBase);
      store.add(hx, hy, hz, col, 'scale', shBone, uaReg);
      if (t <= 4) store.add(hx, hy - 1, hz, p.hornBase, 'scale', shBone, uaReg);
    }

    // Imbricated upper-arm scale cops (y=112..143) meeting pauldrons cleanly on outer arc
    for (let y = 112; y <= 143; y += 1) {
      const f = Math.max(0, (139 - y) / 27);
      const cx = left ? (-23.0 - f * 4.2) : (22.0 + f * 4.2);
      const cz = -2.2 + f * 0.2;
      const rxO = y > 139 ? (9.0 - (y - 139) * 0.15) : (9.0 - f * 0.8);
      const rzO = y > 139 ? (9.4 - (y - 139) * 0.35) : (9.4 - f * 0.8);
      for (let z = -12; z <= 10; z += 1) {
        for (let x = -37; x <= 36; x += 1) {
          if (sgn * x < 22 && y > 118) continue;
          const dx = x - cx;
          const dz = z - cz;
          if (y >= 140 && sgn * dx < 1.5) continue;
          const dO = Math.hypot(dx / rxO, dz / rzO);
          const dI = Math.hypot(dx / (rxO - 1.7), dz / (rzO - 1.7));
          if (dO > 1.0 || dI < 1.0) continue;
          const ring = y === 139 || y === 127 || y === 115 || y === 143;
          const col = ring ? p.ironRim : pickWyvernScale(x, y, z, p);
          const mat = ring ? 'forged_metal' : 'scale';
          store.add(x, y, z, col, mat, uaBone, uaReg);
        }
      }
    }

    // Segmented forearm scale bracers overlapping elbow at y=112..113
    for (let y = 94; y <= 113; y += 1) {
      const f = (113 - y) / 19;
      const fx = left ? (-27.8 - f * 3.2) : (26.8 + f * 3.2);
      const fz = -1.2 + f * 4.2;
      const rxO = 7.8 - f * 1.3;
      const rzO = 8.0 - f * 1.3;
      for (let z = -10; z <= 12; z += 1) {
        for (let x = -39; x <= 38; x += 1) {
          if (sgn * x < 21) continue;
          const dx = x - fx;
          const dz = z - fz;
          const dO = Math.hypot(dx / rxO, dz / rzO);
          const dI = Math.hypot(dx / (rxO - 1.6), dz / (rzO - 1.6));
          if (dO > 1.0 || dI < 1.0) continue;
          const cuff = y === 94 || y === 113;
          const stud = y % 4 === 0 && sgn * dx > 2.4 && Math.abs(dz) <= 1.2;
          const col = stud ? p.brassBright : (cuff ? p.ironMid : pickWyvernScale(x, y, z, p));
          const mat = stud ? 'brass' : (cuff ? 'forged_metal' : 'scale');
          store.add(x, y, z, col, mat, faBone, faReg);
        }
      }
    }
  }
}

function generateWearable(options = {}) {
  const palette = makeWyvernPalette(options);
  const store = createStore();
  assembleCuirassBody(store, palette);
  assembleWingPauldronsAndBracers(store, palette);

  const buckets = new Map();
  for (const b of RIG_BONES) buckets.set(b, []);
  for (const v of store.values()) {
    buckets.get(v.bone).push(v);
  }
  const wearableParts = [];
  for (const bone of RIG_BONES) {
    const voxels = buckets.get(bone);
    if (voxels.length > 0) wearableParts.push({ bone, voxels });
  }

  return {
    palette,
    wearable: {
      id: CUIRASS_KEY,
      name: ASSET_ENTRY.label,
      voxelSizeMeters: CELL_M,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_top',
      layer: 3,
      occludesBodyRegions: [],
      wearableParts: _d2FilterSeamParts(wearableParts),
    },
  };
}

function toCraftGrid(wearable, lodLevel) {
  let loX = Infinity;
  let loY = Infinity;
  let loZ = Infinity;
  let hiX = -Infinity;
  let hiY = -Infinity;
  let hiZ = -Infinity;
  const flat = [];
  for (const p of wearable.wearableParts) {
    for (const v of p.voxels) {
      flat.push(v);
      loX = Math.min(loX, v.x);
      loY = Math.min(loY, v.y);
      loZ = Math.min(loZ, v.z);
      hiX = Math.max(hiX, v.x);
      hiY = Math.max(hiY, v.y);
      hiZ = Math.max(hiZ, v.z);
    }
  }
  const step = lodLevel >= 1 ? 2 : 1;
  const grid = new VoxelCraftGrid(
    Math.max(4, Math.ceil((hiX - loX + 3) / step)),
    Math.max(4, Math.ceil((hiY - loY + 3) / step)),
    Math.max(4, Math.ceil((hiZ - loZ + 3) / step)),
    { voxelSizeMeters: CELL_M * step, materialKeys: SEMANTIC_MATS }
  );
  for (const v of flat) {
    const matIdx = Math.max(1, SEMANTIC_MATS.indexOf(v.material) + 1);
    grid.set(
      Math.floor((v.x - loX + 1) / step),
      Math.floor((v.y - loY + 1) / step),
      Math.floor((v.z - loZ + 1) / step),
      v.color,
      matIdx
    );
  }
  return grid;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, palette } = generateWearable(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = (o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const grid = toCraftGrid(wearable, lodLevel);
  const handle = buildCraftAssetHandle(CUIRASS_KEY, grid, {
    lodLevel,
    id: CUIRASS_KEY,
    entryId: CUIRASS_KEY,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: 0.032,
    clearanceM: 0.032,
    optTier: 'G-OPT1',
    materialId: 'scale',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: SEMANTIC_MATS,
    dyePalette: palette.dye,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };

// Pose-seam clearance voxels removed to prevent joint interpenetration across neutral/raise/step/stride.
const _D2_SEAM_CLEAR = new Set(["-21,144,-2","-22,112,-3","-23,112,-5","-23,112,-6","-24,112,-6","-24,112,-7","-25,112,-7","-26,112,-7","11,95,7","20,144,-1","20,144,-2","21,112,-3","22,112,-5","22,112,-6","23,112,-6","23,112,-7","23,144,-1","23,144,-2","24,112,-7","25,112,-7"]);
function _d2FilterSeamParts(parts) {
  return parts
    .map((part) => ({ bone: part.bone, voxels: part.voxels.filter((v) => !_D2_SEAM_CLEAR.has(v.x + ',' + v.y + ',' + v.z)) }))
    .filter((part) => part.voxels.length > 0);
}
