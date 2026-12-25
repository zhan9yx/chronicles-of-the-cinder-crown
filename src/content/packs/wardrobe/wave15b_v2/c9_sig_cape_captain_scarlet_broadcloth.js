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

  // A) Lowered naval stand-up officer collar strictly behind neck (y=145..149)
  for (let y = 145; y <= 149; y += 1) {
    const rx = 11.4;
    const rz = 7.2;
    const steps = 64;
    for (let i = 0; i < steps; i += 1) {
      const ang = Math.PI * 1.15 + (i / steps) * Math.PI * 0.70;
      for (let t = 0; t < 2; t += 1) {
        const px = cx + Math.cos(ang) * (rx + t);
        const pz = -5.5 + Math.sin(ang) * (rz + t);
        if (pz > -4) continue;
        const isTrim = y === 149 || y === 145;
        if (isTrim) {
          write(px, y, pz, y === 149 ? c.goldBright : c.goldMid, 'brass', 'chest', 'BACK');
        } else {
          write(px, y, pz, t === 1 ? c.navyMid : c.navyDeep, 'fabric', 'chest', 'BACK');
        }
      }
    }
  }

  // B) Narrow rigid shoulder yoke shell connecting collar to epaulets & back cape (y=144..146)
  for (let y = 144; y <= 146; y += 1) {
    for (let z = -16; z <= 10; z += 1) {
      for (let x = -15; x <= 14; x += 1) {
        const dx = x - cx;
        const dz = z + 2.5;
        const dOut = (dx / 14.5) ** 2 + (dz / 13.0) ** 2;
        const dIn = (dx / 10.5) ** 2 + (dz / 9.8) ** 2;
        if (dOut > 1.0 || dIn < 1.0) continue;
        if (dz > 5 && Math.abs(dx) < 7.0) continue;
        const reg = dz >= -0.5 ? 'CHEST' : 'BACK';
        write(x, y, z, y === 146 ? c.redBright : c.redMid, 'fabric', 'chest', reg);
      }
    }
  }
  // Connect rear of rigid yoke down to rear drape top (y=140..145, z=-15..-14)
  for (let y = 140; y <= 145; y += 1) {
    for (let dx = -15; dx <= 15; dx += 1) {
      write(cx + dx, y, -14, c.ivoryMid, 'silk', 'chest', 'BACK');
      write(cx + dx, y, -15, c.redMid, 'fabric', 'chest', 'BACK');
    }
  }

  // C) Compact rearward officer shoulder-board epaulets (clear of upperArm.L/R overhead swing)
  for (const sgn of [-1, 1]) {
    const bone = sgn < 0 ? 'shoulder.L' : 'shoulder.R';
    const reg = sgn < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    for (let dx = 10; dx <= 14; dx += 1) {
      for (let dz = -9; dz <= -2; dz += 1) {
        const px = cx + sgn * dx;
        const border = dz === -9 || dz === -2 || dx === 14;
        write(px, 147, dz, border ? c.goldBright : c.navyLit, border ? 'brass' : 'fabric', bone, reg);
        write(px, 146, dz, c.redMid, 'fabric', bone, reg);
      }
    }
    // Slim over-shoulder strap bridging epaulet/yoke cleanly forward to front frog studs
    for (let z = -2; z <= 10; z += 1) {
      const py = z <= 6 ? 145 : 144;
      write(cx + sgn * 9, py, z, z % 2 === 0 ? c.goldMid : c.redMid, z % 2 === 0 ? 'brass' : 'fabric', 'chest', z >= 0 ? 'CHEST' : 'BACK');
    }
    // Medallion frog anchor studs on front chest (y=142..144, flush z=10)
    for (let y = 142; y <= 144; y += 1) {
      for (let dx = 8; dx <= 10; dx += 1) {
        write(cx + sgn * dx, y, 10, y === 143 && dx === 9 ? c.goldBright : c.goldMid, 'brass', 'chest', 'CHEST');
      }
    }
  }

  // D) Flush double-chain gilded front clasp spanning between medallion studs (y=141..144, z=10)
  for (let dx = -9; dx <= 9; dx += 1) {
    const yTop = Math.round(144 - (1 - (dx * dx) / 81) * 1.0);
    const yBot = Math.round(142 - (1 - (dx * dx) / 81) * 1.2);
    write(cx + dx, yTop, 10, dx % 2 === 0 ? c.goldBright : c.goldMid, 'brass', 'chest', 'CHEST');
    write(cx + dx, yBot, 10, dx % 2 === 0 ? c.goldMid : c.goldDark, 'brass', 'chest', 'CHEST');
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
