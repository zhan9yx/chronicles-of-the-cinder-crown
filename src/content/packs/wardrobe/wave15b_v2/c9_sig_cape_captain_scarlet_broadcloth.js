/**
 * @file src/content/packs/wardrobe/wave15b_v2/c9_sig_cape_captain_scarlet_broadcloth.js
 * Wave-27A V3 Wearable Cloak (G-OPT13, L4): Captain Scarlet Broadcloth Cape.
 * Military ceremonial scarlet broadcloth cape with tall navy stand collar, gold-fringed
 * epaulet shoulder boards, double-chain brass frog clasp, and ivory-lined box-pleat drape.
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

const ID = 'c9_sig_cape_captain_scarlet_broadcloth';
const STEP_M = 0.01;
const MAT_LIST = Object.freeze(['fabric', 'silk', 'brass', 'metal']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ID,
  entryId: ID,
  label: 'Captain Scarlet Broadcloth Cape',
  labelZh: '队长绯红呢大披风',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: 0.064,
  clearanceM: 0.064,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: STEP_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([{ id: 'captain_scarlet_cape_panel', pinnedEdge: 'top', minClearanceM: 0.025 }]),
  sourceRefPath: 'src/content/packs/wardrobe/signature_relics_and_garments/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function navalColors(options) {
  const dp = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const scarlet = normalizeHexNumber(dp.primary, 0x9c2028);
  const navy = normalizeHexNumber(dp.secondary, 0x1e2a44);
  const ivory = normalizeHexNumber(dp.accent, 0xeae1cc);
  const gold = normalizeHexNumber(dp.metal, 0xdca83b);
  return {
    primary: hexNumberToString(scarlet),
    secondary: hexNumberToString(navy),
    accent: hexNumberToString(ivory),
    metal: hexNumberToString(gold),
    c: {
      redBright: scaleLinearHex(scarlet, 1.22),
      redMid: scarlet,
      redFold: scaleLinearHex(scarlet, 0.72),
      redDeep: scaleLinearHex(scarlet, 0.56),
      navyLit: scaleLinearHex(navy, 1.25),
      navyMid: navy,
      navyDeep: scaleLinearHex(navy, 0.72),
      ivoryLit: 0xf4ede0,
      ivoryMid: ivory,
      goldBright: 0xf5cb62,
      goldMid: gold,
      goldDark: scaleLinearHex(gold, 0.72),
    },
  };
}

function buildCaptainData(options) {
  const pal = navalColors(options);
  const c = pal.c;
  const store = new Map();

  const write = (x, y, z, color, material, bone, region, cloth = false) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    const obj = { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region };
    if (cloth) obj.cloth = true;
    store.set(`${ix},${iy},${iz}`, obj);
  };

  const cx = -0.5;

  // A) Tall naval stand-up officer collar (y=146..154) open in front, clearing chest envelope
  for (let y = 146; y <= 154; y += 1) {
    const rx = 12.6;
    const rz = 10.6;
    const steps = 96;
    for (let i = 0; i < steps; i += 1) {
      const ang = Math.PI * 0.68 + (i / steps) * Math.PI * 1.64;
      for (let t = 0; t < 2; t += 1) {
        const px = cx + Math.cos(ang) * (rx + t);
        const pz = -1.5 + Math.sin(ang) * (rz + t);
        const isTrim = y === 154 || y === 146;
        const isButton = y === 150 && (i === 2 || i === steps - 3);
        const reg = pz >= -0.5 ? 'CHEST' : 'BACK';
        if (isTrim || isButton) {
          write(px, y, pz, y === 154 ? c.goldBright : c.goldMid, 'brass', 'chest', reg);
        } else {
          write(px, y, pz, t === 1 ? c.navyMid : c.navyDeep, 'fabric', 'chest', reg);
        }
      }
    }
  }

  // B) Rigid shoulder yoke shell connecting collar to epaulets & back cape (y=145..148)
  for (let y = 145; y <= 148; y += 1) {
    for (let z = -16; z <= 12; z += 1) {
      for (let x = -23; x <= 22; x += 1) {
        const dx = x - cx;
        const dz = z + 1.5;
        const dOut = (dx / 22.0) ** 2 + (dz / 13.5) ** 2;
        const dIn = (dx / 15.0) ** 2 + (dz / 9.8) ** 2;
        if (dOut > 1.0 || dIn < 1.0) continue;
        if (dz > 5 && Math.abs(dx) < 6.0) continue;
        const reg = dz >= -0.5 ? 'CHEST' : 'BACK';
        write(x, y, z, y === 148 ? c.redBright : c.redMid, 'fabric', 'chest', reg);
      }
    }
  }
  // Connect rear of rigid yoke down to rear drape top (y=140..145, z=-15..-14)
  for (let y = 140; y <= 145; y += 1) {
    for (let dx = -18; dx <= 18; dx += 1) {
      write(cx + dx, y, -14, c.ivoryMid, 'silk', 'chest', 'BACK');
      write(cx + dx, y, -15, c.redMid, 'fabric', 'chest', 'BACK');
    }
  }

  // C) Structured officer shoulder-board epaulets + hanging gold bullion fringe
  for (const sgn of [-1, 1]) {
    const bone = sgn < 0 ? 'shoulder.L' : 'shoulder.R';
    const reg = sgn < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    for (let dx = 12; dx <= 25; dx += 1) {
      for (let dz = -8; dz <= 4; dz += 1) {
        const px = cx + sgn * dx;
        const pz = dz;
        const border = Math.abs(dz + 2) >= 5.5 || dx >= 23;
        write(px, 149, pz, border ? c.goldBright : c.navyLit, border ? 'brass' : 'fabric', bone, reg);
        write(px, 148, pz, c.redMid, 'fabric', bone, reg);
      }
    }
    // Bullion fringe tassels hanging off outer edge (y=144..148, clear of upperArm in raise pose)
    for (let dz = -7; dz <= 3; dz += 1) {
      for (let y = 144; y <= 148; y += 1) {
        const col = (dz % 2 === 0) ? (y <= 145 ? c.goldDark : c.goldBright) : c.goldMid;
        write(cx + sgn * 26, y, dz, col, 'brass', bone, reg);
      }
    }
    // Medallion frog anchor studs on front chest (y=142..146)
    for (let y = 142; y <= 146; y += 1) {
      for (let dx = 9; dx <= 12; dx += 1) {
        for (let z = 10; z <= 12; z += 1) {
          write(cx + sgn * dx, y, z, y === 144 && dx === 10 ? c.goldBright : c.goldMid, 'brass', 'chest', 'CHEST');
        }
      }
    }
  }

  // D) Double-chain gilded front clasp spanning between medallion studs (y=142..145)
  for (let dx = -10; dx <= 10; dx += 1) {
    const zChain = Math.round(12.2 - (dx * dx) * 0.018);
    const yTop = Math.round(145 - (1 - (dx * dx) / 100) * 1.1);
    const yBot = Math.round(142 - (1 - (dx * dx) / 100) * 1.4);
    write(cx + dx, yTop, zChain, dx % 2 === 0 ? c.goldBright : c.goldMid, 'brass', 'chest', 'CHEST');
    write(cx + dx, yBot, zChain, dx % 2 === 0 ? c.goldMid : c.goldDark, 'brass', 'chest', 'CHEST');
  }

  // E) Military box-pleated scarlet broadcloth rear drape with ivory silk lining (y=68..142)
  for (let y = 68; y <= 142; y += 1) {
    const f = (142 - y) / 74;
    const halfW = 18.5 + f * 7.5;
    const zBack = -15.5 - f * 5.0;
    const isCloth = y <= 139;

    for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx += 1) {
      const nx = dx / Math.max(1, halfW);
      const pleatIndent = Math.abs(dx) <= 4.0 ? 1.5 : 0;
      const sideCurve = Math.pow(Math.abs(nx), 2.3) * 3.0;
      const zIn = Math.min(-14, Math.round(zBack + pleatIndent + sideCurve));
      const zOut = zIn - 1;
      const isGoldHem = y <= 71 || Math.abs(Math.abs(dx) - halfW) <= 1.8;
      const isNavyStripe = y >= 72 && y <= 74 && !isGoldHem;
      const isGoldPiping = y === 75 && !isGoldHem;

      // Outer crimson broadcloth face
      if (isGoldHem || isGoldPiping) {
        write(cx + dx, y, zOut, y <= 69 ? c.goldDark : c.goldBright, 'brass', 'chest', 'BACK', isCloth);
      } else if (isNavyStripe) {
        write(cx + dx, y, zOut, c.navyMid, 'fabric', 'chest', 'BACK', isCloth);
      } else {
        const pleatCol = Math.abs(dx) <= 4.0
          ? c.redDeep
          : (Math.abs(dx) <= 6.0 ? c.redFold : ((Math.floor((y + dx) / 6) % 2 === 0) ? c.redMid : c.redBright));
        write(cx + dx, y, zOut, pleatCol, 'fabric', 'chest', 'BACK', isCloth);
      }

      // Inner ivory silk lining
      if (isGoldHem) {
        write(cx + dx, y, zIn, c.goldMid, 'brass', 'chest', 'BACK', isCloth);
      } else if (isNavyStripe) {
        write(cx + dx, y, zIn, c.navyDeep, 'fabric', 'chest', 'BACK', isCloth);
      } else {
        write(cx + dx, y, zIn, (y % 5 === 0) ? c.ivoryMid : c.ivoryLit, 'silk', 'chest', 'BACK', isCloth);
      }
    }
  }

  const partsMap = new Map();
  for (const v of store.values()) {
    let arr = partsMap.get(v.bone);
    if (!arr) {
      arr = [];
      partsMap.set(v.bone, arr);
    }
    arr.push(v);
  }
  const wearableParts = [...partsMap.entries()].map(([bone, voxels]) => ({ bone, voxels }));

  return {
    pal,
    wearable: {
      id: ID,
      name: ASSET_ENTRY.label,
      voxelSizeMeters: STEP_M,
      hostSlot: 'cloak_backpiece',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'cape',
      layer: 4,
      occludesBodyRegions: [],
      wearableParts,
      clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
    },
    allVoxels: [...store.values()],
  };
}

function populateCaptainGrid(voxels, lodLevel) {
  let loX = Infinity, loY = Infinity, loZ = Infinity;
  let hiX = -Infinity, hiY = -Infinity, hiZ = -Infinity;
  for (const v of voxels) {
    if (v.x < loX) loX = v.x;
    if (v.y < loY) loY = v.y;
    if (v.z < loZ) loZ = v.z;
    if (v.x > hiX) hiX = v.x;
    if (v.y > hiY) hiY = v.y;
    if (v.z > hiZ) hiZ = v.z;
  }
  const matLookup = Object.fromEntries(MAT_LIST.map((k, i) => [k, i + 1]));
  const dx = 2 - loX;
  const dy = 2 - loY;
  const dz = 2 - loZ;

  if (lodLevel >= 1) {
    const wx = Math.max(8, Math.ceil((hiX - loX + 5) / 2) + 2);
    const wy = Math.max(8, Math.ceil((hiY - loY + 5) / 2) + 2);
    const wz = Math.max(8, Math.ceil((hiZ - loZ + 5) / 2) + 2);
    const g = new VoxelCraftGrid(wx, wy, wz, { voxelSizeMeters: STEP_M * 2, materialKeys: MAT_LIST });
    for (const v of voxels) {
      if ((v.x & 1) || (v.y & 1)) continue;
      const gx = (v.x + dx) >> 1;
      const gy = (v.y + dy) >> 1;
      const gz = (v.z + dz) >> 1;
      if (gx >= 0 && gx < wx && gy >= 0 && gy < wy && gz >= 0 && gz < wz) {
        g.set(gx, gy, gz, v.color, matLookup[v.material] || 1);
      }
    }
    return g;
  }

  const g = new VoxelCraftGrid(hiX - loX + 5, hiY - loY + 5, hiZ - loZ + 5, { voxelSizeMeters: STEP_M, materialKeys: MAT_LIST });
  for (const v of voxels) {
    g.set(v.x + dx, v.y + dy, v.z + dz, v.color, matLookup[v.material] || 1);
  }
  return g;
}

export function buildVisual(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const { pal, wearable, allVoxels } = buildCaptainData(cfg);
  if (cfg.mode === 'wearable') return wearable;

  const lodLevel = Number(cfg.lodLevel ?? cfg.lod ?? 0) >= 1 ? 1 : 0;
  const grid = populateCaptainGrid(allVoxels, lodLevel);
  const handle = buildCraftAssetHandle(ID, grid, {
    lodLevel,
    id: ID,
    entryId: ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: 0.064,
    clearanceM: 0.064,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_LIST,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
