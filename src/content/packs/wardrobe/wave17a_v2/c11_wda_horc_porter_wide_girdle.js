/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_wda_horc_porter_wide_girdle.js
 * Wave-27F Hero Wearable v3 Waist Ornament (L3, belt): Caravan Porter Wide Oxhide Lumbar Girdle.
 * Broad double-buckled weight-bearing waist girdle reinforced with timber lumbar support
 * staves across the back, four hanging heavy canvas chafing hip flaps, and forged cast-iron
 * cargo tie-down D-rings on the outer hips.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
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

const GIRDLE_ID = 'c11_wda_horc_porter_wide_girdle';
const UNIT = 0.01;
const PORT_MATS = Object.freeze(['fabric', 'iron', 'brass', 'timber']);
const EXCLUDED = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: GIRDLE_ID,
  entryId: GIRDLE_ID,
  label: 'Caravan Porter Wide Oxhide Lumbar Girdle',
  labelZh: '驮队力夫腰封',
  hostSlot: 'lower_outfit',
  slot: 'waist_ornament',
  mountSlot: 'skirt',
  mountSlots: Object.freeze(['skirt']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.02,
  clearanceM: 0.02,
  optTier: 'G-OPT1',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['WAIST']),
  preserveMask: EXCLUDED,
  declaredOpenings: Object.freeze(['waist_top', 'waist_bottom']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function buildPorterToneSet(options) {
  const d = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const oxhide = normalizeHexNumber(d.primary, 0x5c3a24);
  const canvas = normalizeHexNumber(d.secondary, 0x948262);
  const brass = normalizeHexNumber(d.accent, 0xc99c42);
  const iron = normalizeHexNumber(d.metal, 0x343840);
  const stave = 0x6b482c;
  return {
    primary: hexNumberToString(oxhide),
    secondary: hexNumberToString(canvas),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(iron),
    t: {
      oxHi: scaleLinearHex(oxhide, 1.28),
      oxMid: oxhide,
      oxDark: scaleLinearHex(oxhide, 0.72),
      stitchTan: 0x8c5e3c,
      canHi: scaleLinearHex(canvas, 1.16),
      canMid: canvas,
      canShade: scaleLinearHex(canvas, 0.80),
      ironMid: iron,
      ironEdge: scaleLinearHex(iron, 1.42),
      brassHi: scaleLinearHex(brass, 1.22),
      brassMid: brass,
      brassLow: scaleLinearHex(brass, 0.72),
      staveMid: stave,
      staveDark: scaleLinearHex(stave, 0.76),
    },
  };
}

function forgeGirdleVoxels(pal) {
  const t = pal.t;
  const cells = [];
  const occupied = new Set();
  const addVoxel = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    const key = `${ix}|${iy}|${iz}`;
    if (occupied.has(key)) return;
    occupied.add(key);
    cells.push({ x: ix, y: iy, z: iz, color, material, bone, region });
  };

  const cx = -0.5;
  const cz = -1.0;

  // Extra-wide reinforced lumbar girdle: pelvis (y=90..98) + lower spine (y=99..103)
  for (let y = 90; y <= 103; y += 1) {
    const isSpine = y >= 99;
    const bone = 'pelvis';
    const region = 'PELVIS';
    const taper = isSpine ? (y - 98) * 0.35 : 0;
    const bulge = Math.sin(((y - 90) / 13) * Math.PI) * 0.9;
    const rx = 19.3 - taper + bulge * 0.4;
    const rz = 12.6 - taper * 0.3 + bulge * 0.5;
    const isStitchRow = y === 90 || y === 103 || y === 96;
    const isStrapMid = y === 96;
    const samples = 168;

    for (let i = 0; i < samples; i += 1) {
      const th = (i / samples) * Math.PI * 2;
      const ca = Math.cos(th);
      const sa = Math.sin(th);
      const isBackZone = sa < -0.52;
      const isStave = isBackZone && (Math.abs(Math.round(ca * 10)) % 3 === 0) && y >= 91 && y <= 102;
      const isBuckleBand = ((y >= 91 && y <= 94) || (y >= 98 && y <= 101)) && sa > 0.82 && Math.abs(ca) < 0.25;
      const depthMax = isBuckleBand ? 2.4 : (isStave ? 2.2 : 1.6);

      for (let r = depthMax; r >= 0; r -= 0.6) {
        const px = cx + ca * (rx + r);
        const pz = cz + sa * (rz + r);
        if (isBuckleBand && r >= 1.2) {
          const inner = Math.abs(ca) < 0.12 && (y === 92 || y === 93 || y === 99 || y === 100);
          addVoxel(px, y, pz, inner ? t.oxDark : (r > 1.8 ? t.brassHi : t.brassMid), inner ? 'fabric' : 'brass', bone, region);
        } else if (isStave && r >= 1.2) {
          addVoxel(px, y, pz, (y % 4 === 0) ? t.ironEdge : (r > 1.6 ? t.staveMid : t.staveDark), (y % 4 === 0) ? 'iron' : 'timber', bone, region);
        } else if (isStrapMid && r >= 1.0 && (i % 12 === 0)) {
          addVoxel(px, y, pz, t.ironEdge, 'iron', bone, region);
        } else if (isStitchRow && r >= 1.0) {
          addVoxel(px, y, pz, t.stitchTan, 'fabric', bone, region);
        } else {
          const shade = (Math.floor(i / 14) + Math.floor(y / 3)) % 3;
          const col = shade === 0 ? t.oxHi : (shade === 2 ? t.oxDark : t.oxMid);
          addVoxel(px, y, pz, col, 'fabric', bone, region);
        }
      }
    }
  }

  // Twin protruding brass prong bars on front (+Z)
  for (const by of [91, 92, 93, 94, 98, 99, 100, 101]) {
    const bone = 'pelvis';
    const reg = 'PELVIS';
    addVoxel(-1, by, 14, t.brassHi, 'brass', bone, reg);
    addVoxel(0, by, 14, t.brassLow, 'brass', bone, reg);
  }

  // Four thick rectangular canvas chafing hip flaps (bound to thigh.L / thigh.R, joined at y=90)
  const flapSpec = [
    { ang: Math.PI * 0.28, bone: 'thigh.R', reg: 'THIGH_R' },
    { ang: Math.PI * 0.72, bone: 'thigh.L', reg: 'THIGH_L' },
    { ang: Math.PI * 1.28, bone: 'thigh.L', reg: 'THIGH_L' },
    { ang: Math.PI * 1.72, bone: 'thigh.R', reg: 'THIGH_R' },
  ];
  for (const fl of flapSpec) {
    for (let y = 71; y <= 90; y += 1) {
      const drop = (90 - y) / 19;
      const rx = 19.8 + drop * 1.3;
      const rz = 13.2 + drop * 0.9;
      for (let dA = -0.27; dA <= 0.27; dA += 0.042) {
        const a = fl.ang + dA;
        const isBottomLeather = y <= 73;
        const isEdge = Math.abs(Math.abs(dA) - 0.27) < 0.045;
        const isRivet = y === 88 && Math.abs(dA) < 0.14;
        for (let w = 0; w <= 1.0; w += 0.55) {
          const px = cx + Math.cos(a) * (rx + w);
          const pz = cz + Math.sin(a) * (rz + w);
          if ((fl.bone === 'thigh.L' && Math.round(px) > -1) || (fl.bone === 'thigh.R' && Math.round(px) < 0)) continue;
          if (isBottomLeather) {
            addVoxel(px, y, pz, t.oxDark, 'fabric', fl.bone, fl.reg);
          } else if (isRivet && w >= 0.5) {
            addVoxel(px, y, pz, t.ironEdge, 'iron', fl.bone, fl.reg);
          } else if (isEdge) {
            addVoxel(px, y, pz, t.canShade, 'fabric', fl.bone, fl.reg);
          } else {
            const stripe = ((Math.floor(y / 3) + Math.round(dA * 8)) & 1) === 0;
            addVoxel(px, y, pz, stripe ? t.canHi : t.canMid, 'fabric', fl.bone, fl.reg);
          }
        }
      }
    }
  }

  // Twin forged cast-iron cargo tie-down D-rings mounted solidly onto outer hips (pelvis)
  for (const sgn of [-1, 1]) {
    const anchorX = sgn < 0 ? -20 : 19;
    // Heavy mounting tab into belt
    for (let y = 93; y <= 96; y += 1) {
      for (let z = -2; z <= 0; z += 1) {
        addVoxel(anchorX, y, z, t.ironMid, 'iron', 'pelvis', 'PELVIS');
        addVoxel(anchorX + sgn, y, z, t.brassMid, 'brass', 'pelvis', 'PELVIS');
      }
    }
    // Protruding D-ring loop
    for (let a = 0; a < 18; a += 1) {
      const phi = (a / 18) * Math.PI * 2;
      const rx = anchorX + sgn * 2 + Math.round(Math.cos(phi) * 1.4);
      const ry = 93 + Math.round(Math.sin(phi) * 2.4);
      addVoxel(rx, ry, -1, a % 3 === 0 ? t.ironEdge : t.ironMid, 'iron', 'pelvis', 'PELVIS');
      addVoxel(rx, ry, -2, t.ironMid, 'iron', 'pelvis', 'PELVIS');
    }
  }

  const mapByBone = new Map();
  for (const c of cells) {
    if (c.bone === 'pelvis' && c.y <= 92) {
      c.bone = c.x < 0 ? 'thigh.L' : 'thigh.R';
      c.region = c.x < 0 ? 'THIGH_L' : 'THIGH_R';
    }
    if (!mapByBone.has(c.bone)) mapByBone.set(c.bone, []);
    mapByBone.get(c.bone).push(c);
  }
  return Array.from(mapByBone, ([bone, voxels]) => ({ bone, voxels }));
}

function buildWearableData(opt) {
  const pal = buildPorterToneSet(opt);
  const wearableParts = forgeGirdleVoxels(pal);
  return {
    pal,
    wearable: {
      id: GIRDLE_ID,
      name: GIRDLE_ID,
      voxelSizeMeters: UNIT,
      hostSlot: 'lower_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'skirt',
      layer: 3,
      occludesBodyRegions: [],
      wearableParts,
    },
  };
}

function fillVoxelGrid(wearableParts, lod) {
  const matLookup = { fabric: 1, iron: 2, brass: 3, timber: 4 };
  const list = [];
  for (const p of wearableParts) {
    for (const v of p.voxels) list.push(v);
  }
  let x0 = Infinity;
  let y0 = Infinity;
  let z0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  let z1 = -Infinity;
  for (const v of list) {
    x0 = Math.min(x0, v.x);
    y0 = Math.min(y0, v.y);
    z0 = Math.min(z0, v.z);
    x1 = Math.max(x1, v.x);
    y1 = Math.max(y1, v.y);
    z1 = Math.max(z1, v.z);
  }
  const div = lod >= 1 ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.floor((x1 - x0) / div) + 3,
    Math.floor((y1 - y0) / div) + 3,
    Math.floor((z1 - z0) / div) + 3,
    { voxelSizeMeters: UNIT * div, materialKeys: PORT_MATS },
  );
  for (const v of list) {
    g.set(
      Math.floor((v.x - x0) / div) + 1,
      Math.floor((v.y - y0) / div) + 1,
      Math.floor((v.z - z0) / div) + 1,
      v.color,
      matLookup[v.material] || 1,
    );
  }
  return g;
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const { wearable, pal } = buildWearableData(cfg);
  if (cfg.mode === 'wearable') return wearable;

  const lodLevel = (cfg.lodLevel >= 1 || cfg.lod === 1) ? 1 : 0;
  const grid = fillVoxelGrid(wearable.wearableParts, lodLevel);
  const handle = buildCraftAssetHandle(GIRDLE_ID, grid, {
    lodLevel,
    id: GIRDLE_ID,
    entryId: GIRDLE_ID,
    slot: 'waist_ornament',
    hostSlot: 'lower_outfit',
    mountSlot: 'skirt',
    mountSlots: ['skirt'],
    layer: 3,
    shellOffsetMeters: 0.02,
    clearanceM: 0.02,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  });
  return {
    ...handle,
    stats: {
      ...handle.stats,
      drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? PORT_MATS.length,
    },
    wearable,
    grid,
    materialKeys: PORT_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
