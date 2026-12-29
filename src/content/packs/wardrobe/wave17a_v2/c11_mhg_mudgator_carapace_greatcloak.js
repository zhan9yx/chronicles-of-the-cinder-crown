/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_mhg_mudgator_carapace_greatcloak.js
 * Wave-27A Iconic Hero V3 Cloak Backpiece (cape, L4): Mudgator Carapace Armored Mantle.
 * Heavy swamp-olive beveled carapace scute plates stacked in 3 interlocking columns over a coarse
 * dark umber fabric trailing skirt, linked to an iron-riveted shoulder yoke.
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

const GATOR_ID = 'c11_mhg_mudgator_carapace_greatcloak';
const UNIT_M = 0.01;
const GATOR_MATS = Object.freeze(['scale', 'fabric', 'forged_metal', 'brass']);
const UNCOVERED_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const GATOR_V7_META = Object.freeze({
  rigidUpperYoke: true,
  flarePreserveScale: 0.92,
  shoulderFlareClearanceM: 0.024,
  v7Tier3Polished: true,
});

const GATOR_PANEL = Object.freeze({
  pinnedEdge: 'top',
  minClearanceM: 0.025,
});

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: GATOR_ID,
  entryId: GATOR_ID,
  label: 'Mudgator Carapace Armored Mantle',
  labelZh: '鳄龟泥铠重披',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  mountSlot: 'cape',
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: 0.032,
  clearanceM: 0.032,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: UNIT_M,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'scale',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: UNCOVERED_ZONES,
  declaredOpenings: Object.freeze(['neck_open', 'front_open', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'mud']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([Object.freeze({
    id: 'mudgator_carapace_panel',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['chest']),
    pinnedEdge: 'top',
    minClearanceM: 0.025,
    materialId: 'scale',
  })]),
  v7Meta: GATOR_V7_META,
  sourceRefPath: 'src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function mudgatorPalette(cfg) {
  const src = cfg?.dyePalette && typeof cfg.dyePalette === 'object' ? cfg.dyePalette : {};
  const scute = normalizeHexNumber(src.primary, 0x4b5336);
  const mud = normalizeHexNumber(src.mud, 0x3b3326);
  const iron = normalizeHexNumber(src.metal, 0x32373c);
  const ridge = normalizeHexNumber(src.accent, 0x737b50);
  const stud = normalizeHexNumber(src.secondary, 0xc2b79c);
  return {
    primary: hexNumberToString(scute),
    secondary: hexNumberToString(stud),
    accent: hexNumberToString(ridge),
    metal: hexNumberToString(iron),
    mud: hexNumberToString(mud),
    sw: {
      scute,
      scuteDark: scaleLinearHex(scute, 0.64),
      scuteHi: 0x5f6845,
      mud,
      mudDark: scaleLinearHex(mud, 0.72),
      mudMid: 0x4b4130,
      iron,
      forged: 0x4c535a,
      ironDark: 0x22262a,
      ridge,
      ridgeHi: 0x8a9264,
      stud,
      studHi: 0xdbd2ba,
      brass: 0xa6894d,
      brassHi: 0xc9ab68,
    },
  };
}

function stampScuteTile(put, sw, cx, cy, baseZ, hw, hh) {
  let dy = -hh;
  while (dy <= hh) {
    let dx = -hw;
    while (dx <= hw) {
      const dNorm = Math.abs(dx) / hw + Math.abs(dy) / hh;
      if (dNorm <= 1.2) {
        const bulge = Math.max(0, Math.round((1.0 - dNorm * 0.68) * 3.4));
        const keel = Math.abs(dx) <= 1 && Math.abs(dy) <= hh - 1;
        const rim = dNorm > 0.92;
        for (let t = 0; t <= bulge; t += 1) {
          const pz = Math.max(-22, baseZ - t);
          const grain = ((cx + dx + cy + dy) & 1) === 0;
          const col = keel
            ? (dy === 0 ? sw.ridgeHi : (grain ? sw.ridge : sw.scuteHi))
            : (rim ? sw.scuteDark : (t === bulge ? (grain ? sw.scuteHi : sw.scute) : (grain ? sw.scute : sw.scuteDark)));
          put(cx + dx, cy + dy, pz, col, 'scale', 'chest', 'BACK', true);
        }
        if (keel && Math.abs(dy) <= 1) {
          const bossZ = Math.max(-23, baseZ - bulge - 1);
          const isBrassPin = dy === 0 && Math.abs(dx) === 0;
          put(cx + dx, cy + dy, bossZ, isBrassPin ? sw.brassHi : (cx === 0 ? sw.studHi : sw.stud), isBrassPin ? 'brass' : 'scale', 'chest', 'BACK', true);
        }
      }
      dx += 1;
    }
    dy += 1;
  }
}

function buildGreatcloak(options) {
  const pal = mudgatorPalette(options);
  const sw = pal.sw;
  const map = new Map();
  const put = (x, y, z, color, material, bone, region, cloth) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    const node = { x: ix, y: iy, z: iz, color, material, bone, region };
    if (cloth) node.cloth = true;
    map.set(`${ix},${iy},${iz}`, node);
  };

  // Heavy swamp-fabric trailing mantle backing (y=76..139, cloth: true, z=-20..-16, Gnome pelvis + Myconid clearance)
  let row = 76;
  while (row <= 139) {
    const u = (139 - row) / 63;
    const hw = Math.round(17 + u * 5 - (u > 0.72 ? (u - 0.72) * 14 : 0));
    const backZ = -16 - Math.round(u * 2.5);
    const chainRow = (row >= 106 && row <= 109) || (row >= 133 && row <= 136) || (row >= 88 && row <= 90);
    let dx = -hw;
    while (dx <= hw) {
      const x = -0.5 + dx;
      const nx = dx / Math.max(1, hw);
      const centerBow = (1 - nx * nx) > 0.45 && row <= 134 ? 1 : 0;
      const curveZ = Math.max(-19, backZ - centerBow);
      const ironLink = chainRow && Math.abs(dx) % 3 < 2;
      const hemTrim = row <= 79 && Math.abs(dx) % 2 === 0;
      const weave = ((Math.abs(dx) + row) % 3);
      if (ironLink) {
        put(x, row, curveZ, (row + dx) % 2 === 0 ? sw.forged : sw.ironDark, 'forged_metal', 'chest', 'BACK', true);
      } else if (hemTrim) {
        put(x, row, curveZ, (row + dx) % 2 === 0 ? sw.brassHi : sw.brass, 'brass', 'chest', 'BACK', true);
      } else {
        const clothCol = weave === 0 ? sw.mudDark : (weave === 1 ? sw.mudMid : sw.mud);
        put(x, row, curveZ, clothCol, 'fabric', 'chest', 'BACK', true);
      }
      const outerCol = (Math.abs(dx) + row) % 2 === 0 ? sw.mudDark : sw.mud;
      put(x, row, Math.max(-20, curveZ - 1), outerCol, 'fabric', 'chest', 'BACK', true);
      dx += 1;
    }
    row += 1;
  }

  // Three heavy interlocking columns of beveled mudgator carapace scutes across upper back
  const plateRows = [131, 120, 109, 98];
  let rIdx = 0;
  while (rIdx < plateRows.length) {
    const py = plateRows[rIdx];
    const baseZ = -17 - (rIdx >= 1 ? 1 : 0) - (rIdx >= 3 ? 1 : 0);
    stampScuteTile(put, sw, 0, py, baseZ, 5, 4);
    stampScuteTile(put, sw, -11, py, baseZ, 4, 4);
    stampScuteTile(put, sw, 11, py, baseZ, 4, 4);
    rIdx += 1;
  }

  // Myconid-safe nape cradle ceiling on iron shoulder yoke (clears fungal_cap in both native_fit & adapted_fit)
  const gatorYokeMaxY = (ax) => {
    if (ax <= 5.5) return 139;
    if (ax <= 8.5) return 140;
    if (ax <= 11.5) return 141;
    if (ax <= 14.5) return 143;
    return 145;
  };

  // Iron-riveted shoulder yoke arch dipping cleanly behind nape (y=136..145, |x|<=18, z=-15..-13)
  let idx = 0;
  while (idx <= 38) {
    const a = (idx / 38) * Math.PI;
    const x = Math.round(-0.5 + Math.cos(a) * 18.0);
    const z = Math.round(-13.0 - Math.sin(a) * 2.0);
    const bone = x <= -16 ? 'shoulder.L' : (x >= 16 ? 'shoulder.R' : 'chest');
    const region = bone === 'chest' ? 'BACK' : (x < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R');
    const yTop = gatorYokeMaxY(Math.abs(x + 0.5));
    const yBot = Math.min(139, yTop - 3);
    let y = yBot;
    while (y <= yTop) {
      const rivet = idx % 5 === 0 && y === yTop - 1;
      put(x, y, z, rivet ? sw.stud : (y === yTop ? sw.forged : (y % 2 === 0 ? sw.iron : sw.ironDark)), rivet ? 'scale' : 'forged_metal', bone, region, false);
      y += 1;
    }
    idx += 1;
  }

  // Bridge shoulder yoke cleanly into top of carapace backing with stepped beveled shoulder scute flares
  for (const sgn of [-1, 1]) {
    const sb = sgn < 0 ? 'shoulder.L' : 'shoulder.R';
    const sr = sgn < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    const bx = sgn < 0 ? -17 : 16;
    for (let y = 138; y <= 143; y += 1) {
      for (let z = -17; z <= -13; z += 1) {
        const isEdge = y === 143 || z === -17;
        put(bx, y, z, isEdge ? sw.brass : ((y + z) % 2 === 0 ? sw.forged : sw.iron), isEdge ? 'brass' : 'forged_metal', sb, sr, false);
        if (y >= 140 && z <= -15) {
          put(bx + sgn, y, z, y === 143 ? sw.ridgeHi : sw.scuteHi, 'scale', sb, sr, false);
        }
      }
    }
  }

  const groups = new Map([['chest', []], ['shoulder.L', []], ['shoulder.R', []]]);
  for (const v of map.values()) groups.get(v.bone).push(v);
  const wearableParts = [];
  for (const [bone, voxels] of groups.entries()) {
    if (voxels.length > 0) wearableParts.push({ bone, voxels });
  }

  return {
    pal,
    wearable: {
      id: GATOR_ID,
      name: ASSET_ENTRY.label,
      voxelSizeMeters: UNIT_M,
      hostSlot: 'cloak_backpiece',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'cape',
      layer: 4,
      occludesBodyRegions: [],
      clothPanel: GATOR_PANEL,
      v7Meta: GATOR_V7_META,
      wearableParts,
    },
  };
}

function fillGatorGrid(wearable, lodLevel) {
  const matIds = new Map();
  GATOR_MATS.forEach((m, i) => matIds.set(m, i + 1));
  const grid = new VoxelCraftGrid(60, 76, 32, { voxelSizeMeters: UNIT_M, materialKeys: GATOR_MATS });
  const dec = lodLevel >= 1;
  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) {
      if (dec && ((v.x & 1) || (v.z & 1))) continue;
      const gx = v.x + 30;
      const gy = v.y - 74;
      const gz = v.z + 26;
      if (gx >= 0 && gx < 60 && gy >= 0 && gy < 76 && gz >= 0 && gz < 32) {
        grid.set(gx, gy, gz, v.color, matIds.get(v.material) || 1);
      }
    }
  }
  return grid;
}

export function buildVisual(opts = {}) {
  const cfg = opts && typeof opts === 'object' ? opts : {};
  const { pal, wearable } = buildGreatcloak(cfg);
  if (cfg.mode === 'wearable') return wearable;

  const lodLevel = cfg.lodLevel ?? cfg.lod ?? 0;
  const grid = fillGatorGrid(wearable, lodLevel);
  const handle = buildCraftAssetHandle(GATOR_ID, grid, {
    lodLevel,
    id: GATOR_ID,
    entryId: GATOR_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: 0.032,
    clearanceM: 0.032,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: ASSET_ENTRY.clothParts,
    materialId: 'scale',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: GATOR_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
