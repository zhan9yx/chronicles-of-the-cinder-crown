/**
 * @file src/content/packs/wardrobe/wave15a_v2/c7_apex_gear_ashplume_firebird.js
 * Wave-27A Hero V3 Cloak Backpiece (cape, L4): Ashplume Firebird Cloak.
 * Apex phoenix-plume mantle featuring a high flaring ash-and-flame collar crown
 * (y>=135), gilded brass gorget clasp, sweeping winged dorsal cloak with raised
 * obsidian-gold spine ridge, and forked swallowtail ember-to-solar-gold hem
 * (cloth: true, z <= -14).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const PHOENIX_ID = 'c7_apex_gear_ashplume_firebird';
const GRID_STEP = 0.01;
const MAT_SET = Object.freeze(['feather', 'emissive_rune', 'brass', 'brass', 'silk']);
const MOUNT_BONES = Object.freeze(['chest', 'shoulder.L', 'shoulder.R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: PHOENIX_ID,
  entryId: PHOENIX_ID,
  label: 'Ashplume Firebird Cloak',
  labelZh: '烬羽火鸟霸主披风',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: 0.036,
  clearanceM: 0.036,
  optTier: 'G-OPT13',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: GRID_STEP,
  materialId: 'feather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: MOUNT_BONES,
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_crest', 'front_open', 'forked_hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([Object.freeze({
    id: 'ashplume_phoenix_tail',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['chest']),
    pinnedEdge: 'top',
    minClearanceM: 0.025,
    materialId: 'feather',
  })]),
  sourceRefPath: 'src/content/packs/monsters/mh_apex_monsters_and_gear/apexGearSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function phoenixColors(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const ash = normalizeHexNumber(dp.primary, 0x2d292c);
  const flame = normalizeHexNumber(dp.secondary, 0xf5a21d);
  const ember = normalizeHexNumber(dp.accent, 0xe35216);
  const gold = normalizeHexNumber(dp.metal, 0xd4a438);
  return {
    dye: {
      primary: hexNumberToString(ash),
      secondary: hexNumberToString(flame),
      accent: hexNumberToString(ember),
      metal: hexNumberToString(gold),
    },
    ashVoid: 0x1a1719,
    ashBase: ash,
    ashRim: 0x453e43,
    ashScale: 0x574d54,
    emberDeep: 0xab2712,
    emberMid: ember,
    emberBright: 0xf27022,
    flameGold: flame,
    solarTip: 0xffcf4d,
    solarWhite: 0xffe896,
    brassDark: 0xa67921,
    brassMain: gold,
    brassLit: 0xf0c965,
    liningSilk: 0x361814,
  };
}

function createVoxelBag() {
  const store = new Map();
  return {
    put(x, y, z, color, material, bone, region, cloth = false) {
      const ix = Math.round(x);
      const iy = Math.round(y);
      const iz = Math.round(z);
      const item = { x: ix, y: iy, z: iz, color, material, bone, region };
      if (cloth) item.cloth = true;
      store.set(`${ix},${iy},${iz}`, item);
    },
    entries() {
      return [...store.values()];
    },
  };
}

function buildPhoenixCrownAndGorget(bag, c) {
  // High flaring apex phoenix collar crest (strictly rear/above shoulders)
  for (let y = 145; y <= 162; y += 1) {
    const u = (y - 145) / 17;
    const flare = u > 0.25 ? Math.pow((u - 0.25) / 0.75, 1.4) * 5.2 : 0;
    const rx = 18.8 + flare;
    const rz = 13.8 + flare * 0.7;
    const zMid = -1.5;

    for (let s = 0; s < 140; s += 1) {
      const theta = (s / 140) * Math.PI * 2;
      const cs = Math.cos(theta);
      const sn = Math.sin(theta);
      if (sn > 0.15) continue;
      // Phoenix crown flame notches along upper crest
      const plumeMask = Math.abs(Math.sin(theta * 5.0));
      if (y > 151 && plumeMask < (y - 151) / 12.0) continue;

      for (let th = 0; th < 2; th += 1) {
        const vx = Math.round(cs * (rx - th * 0.9));
        const vz = Math.round(zMid + sn * (rz - th * 0.9));
        if (Math.hypot(vx / 8.5, (vz + 2.5) / 6.5) < 1.0) continue;
        if (y === 145 && Math.abs(vx) < 15 && vz > -10) continue;

        const isTipSolar = y >= 157;
        const isTipEmber = y >= 151 && y < 157;
        if (isTipSolar) {
          bag.put(vx, y, vz, y >= 160 ? c.solarWhite : c.solarTip, 'emissive_rune', 'chest', 'BACK', false);
        } else if (isTipEmber) {
          bag.put(vx, y, vz, (y % 2 === 0) ? c.flameGold : c.emberMid, 'emissive_rune', 'chest', 'BACK', false);
        } else {
          bag.put(vx, y, vz, (Math.abs(vx) + y) % 5 === 0 ? c.ashScale : c.ashRim, 'brass', 'chest', 'BACK', false);
        }
      }
    }
  }
  // Over-shoulder arched gilded bridges (y=147..148) connecting front gorget to rear crest
  for (const sgn of [-1, 1]) {
    for (let z = -15; z <= 12; z += 1) {
      const bx = sgn * (z > 0 ? 11 : 12);
      const by = (z >= -8 && z <= 6) ? 147 : 144;
      bag.put(bx, by, z, c.brassMain, 'brass', 'chest', z < 0 ? 'BACK' : 'CHEST', false);
      bag.put(bx + sgn, by, z, c.ashRim, 'brass', 'chest', z < 0 ? 'BACK' : 'CHEST', false);
      bag.put(bx, by + 1, z, c.brassLit, 'brass', 'chest', z < 0 ? 'BACK' : 'CHEST', false);
      if (z === -8 || z === 6) {
        for (let dy = 144; dy <= 147; dy += 1) {
          bag.put(bx, dy, z + (z < 0 ? -1 : 1), c.brassMain, 'brass', 'chest', z < 0 ? 'BACK' : 'CHEST', false);
        }
      }
    }
  }
  // Gilded front gorget clasp (z=12..13, y=139..142) with ember jewel center
  for (let x = -11; x <= 11; x += 1) {
    for (let y = 139; y <= 142; y += 1) {
      const isJewel = Math.abs(x) <= 1 && (y === 140 || y === 141);
      bag.put(x, y, 12, isJewel ? c.emberBright : (y === 142 ? c.brassLit : c.brassMain), isJewel ? 'emissive_rune' : 'brass', 'chest', 'CHEST', false);
      if (Math.abs(x) <= 5) {
        bag.put(x, y, 13, isJewel ? c.solarTip : c.brassLit, isJewel ? 'emissive_rune' : 'brass', 'chest', 'CHEST', false);
      }
    }
  }
  // Vertical struts linking front gorget up to shoulder bridges
  for (const sgn of [-1, 1]) {
    for (let y = 142; y <= 147; y += 1) {
      bag.put(sgn * 11, y, 12, c.brassMain, 'brass', 'chest', 'CHEST', false);
      bag.put(sgn * 12, y, 12, c.ashScale, 'brass', 'chest', 'CHEST', false);
    }
  }
  // Rear yoke lock bar (z=-14..-15, y=139..146) binding drape cleanly to crown
  for (let x = -18; x <= 18; x += 1) {
    for (let y = 139; y <= 146; y += 1) {
      bag.put(x, y, -14, y >= 145 ? c.brassMain : c.ashScale, y >= 145 ? 'brass' : 'brass', 'chest', 'BACK', false);
      bag.put(x, y, -15, y === 144 ? c.emberMid : c.ashRim, y === 144 ? 'emissive_rune' : 'brass', 'chest', 'BACK', false);
    }
  }
  // Outer shoulder wing-scale anchors (shoulder.L / shoulder.R, cleanly behind arm)
  for (const sgn of [-1, 1]) {
    const shBone = sgn < 0 ? 'shoulder.L' : 'shoulder.R';
    const shReg = sgn < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    for (let y = 144; y <= 147; y += 1) {
      for (let z = -10; z <= -6; z += 1) {
        const px = sgn * 18;
        bag.put(px, y, z, y === 147 ? c.flameGold : c.ashScale, y === 147 ? 'emissive_rune' : 'brass', shBone, shReg, false);
        bag.put(px + sgn, y, z, c.brassLit, 'brass', shBone, shReg, false);
      }
    }
  }
}

function buildWingedSwallowtail(bag, c) {
  // Sweeping winged phoenix cape with deep forked V-tail hem strictly z <= -14, cloth: true
  for (let y = 72; y <= 140; y += 1) {
    const f = (140 - y) / 68;
    const halfSpan = 18.5 + Math.sin(f * Math.PI * 0.78) * 10.5;
    const zSweep = -14.2 - f * 5.2;

    for (let x = -Math.ceil(halfSpan); x <= Math.ceil(halfSpan); x += 1) {
      const xn = x / Math.max(1, halfSpan);
      // Forked swallowtail V cutout in center bottom
      const forkMinY = 72 + Math.max(0, 18 - Math.abs(x) * 0.92);
      if (y < forkMinY) continue;

      const dorsalSpine = Math.abs(x) <= 2 ? -1.8 : 0;
      const featherRipple = Math.sin(x * 0.55 + y * 0.14) * 0.65;
      const zCurve = Math.round(zSweep + dorsalSpine + featherRipple + xn * xn * 4.5);

      for (let layer = 0; layer < 2; layer += 1) {
        const pz = Math.min(-14, zCurve - layer);
        const distHem = y - forkMinY;
        const isSpine = Math.abs(x) <= 2 && layer === 0;
        const isGoldTip = distHem <= 3.5;
        const isFlameBand = distHem <= 8.5 || Math.abs(xn) > 0.87;
        const isEmberBand = distHem <= 14.0 || Math.abs(xn) > 0.76;

        if (isSpine) {
          const col = (y % 4 === 0) ? c.brassLit : ((y % 2 === 0) ? c.ashScale : c.brassDark);
          bag.put(x, y, pz, col, (y % 4 === 0) ? 'brass' : 'brass', 'chest', 'BACK', true);
        } else if (isGoldTip) {
          bag.put(x, y, pz, distHem <= 1.2 ? c.solarWhite : c.solarTip, 'emissive_rune', 'chest', 'BACK', true);
        } else if (isFlameBand) {
          bag.put(x, y, pz, (x + y) % 2 === 0 ? c.flameGold : c.emberBright, 'emissive_rune', 'chest', 'BACK', true);
        } else if (isEmberBand) {
          bag.put(x, y, pz, (x + y) % 3 === 0 ? c.emberMid : c.emberDeep, 'feather', 'chest', 'BACK', true);
        } else {
          const col = layer === 1 ? c.liningSilk : (((Math.abs(x) + y) % 7 === 0) ? c.ashScale : ((x + y) % 3 === 0 ? c.ashVoid : c.ashBase));
          bag.put(x, y, pz, col, layer === 1 ? 'silk' : 'feather', 'chest', 'BACK', true);
        }
      }
    }
  }
}

function makeWearable(opts = {}) {
  const c = phoenixColors(opts);
  const bag = createVoxelBag();
  buildPhoenixCrownAndGorget(bag, c);
  buildWingedSwallowtail(bag, c);

  const map = new Map();
  for (const b of MOUNT_BONES) map.set(b, []);
  for (const v of bag.entries()) {
    map.get(v.bone).push(v);
  }
  const wearableParts = [];
  for (const b of MOUNT_BONES) {
    const voxels = map.get(b);
    if (voxels.length > 0) wearableParts.push({ bone: b, voxels });
  }

  return {
    c,
    wearable: {
      id: PHOENIX_ID,
      name: ASSET_ENTRY.label,
      voxelSizeMeters: GRID_STEP,
      hostSlot: 'cloak_backpiece',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'cape',
      layer: 4,
      occludesBodyRegions: [],
      clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
      wearableParts,
    },
  };
}

function packCraftGrid(wearable, lodLevel) {
  let loX = Infinity;
  let loY = Infinity;
  let loZ = Infinity;
  let hiX = -Infinity;
  let hiY = -Infinity;
  let hiZ = -Infinity;
  const buf = [];
  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) {
      buf.push(v);
      loX = Math.min(loX, v.x);
      loY = Math.min(loY, v.y);
      loZ = Math.min(loZ, v.z);
      hiX = Math.max(hiX, v.x);
      hiY = Math.max(hiY, v.y);
      hiZ = Math.max(hiZ, v.z);
    }
  }
  const stride = lodLevel >= 1 ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.max(4, Math.ceil((hiX - loX + 3) / stride)),
    Math.max(4, Math.ceil((hiY - loY + 3) / stride)),
    Math.max(4, Math.ceil((hiZ - loZ + 3) / stride)),
    { voxelSizeMeters: GRID_STEP * stride, materialKeys: MAT_SET }
  );
  for (const v of buf) {
    g.set(
      Math.floor((v.x - loX + 1) / stride),
      Math.floor((v.y - loY + 1) / stride),
      Math.floor((v.z - loZ + 1) / stride),
      v.color,
      Math.max(1, MAT_SET.indexOf(v.material) + 1)
    );
  }
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, c } = makeWearable(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = (o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const grid = packCraftGrid(wearable, lodLevel);
  const handle = buildCraftAssetHandle(PHOENIX_ID, grid, {
    lodLevel,
    id: PHOENIX_ID,
    entryId: PHOENIX_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: 0.036,
    clearanceM: 0.036,
    optTier: 'G-OPT13',
    materialId: 'feather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: GRID_STEP },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_SET,
    dyePalette: c.dye,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: GRID_STEP },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: GRID_STEP },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
